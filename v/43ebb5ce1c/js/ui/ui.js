// ───────────────────────── interface ─────────────────────────
const $ = s => document.querySelector(s);
const ICON = {
  atk: '<path d="M4 20 19 5l1-3-3 1L4 17zM3 14l7 7M6 18l-3 3"/>',
  heavy: '<path d="M12 6v15M5 13c0 5 3 8 7 8s7-3 7-8l-3 2M5 13l3 2M8 9h8"/><circle cx="12" cy="4" r="2"/>',
  roll: '<path d="M20 12a8 8 0 1 1-3-6.2M20 3v5h-5"/><path d="M12 9a3 3 0 1 0 3 3"/>',
  flare: '<path d="M9 9h6l1 9H8zM10 6h4M12 3v3M12 12v3M3 12h2M19 12h2M5 5l1.5 1.5M19 5l-1.5 1.5"/>',
  heal: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 1.500 2 1.500 3C12 8 12 5 12 2z"/>',
  lock: '<circle cx="12" cy="12" r="3"/><path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7z"/>',
};
const ico = k => `<svg class="g" viewBox="0 0 24 24">${ICON[k]}</svg>`;
// the wordmark, cut by hand: blade serifs, a pearl for each crossbar, an eye in the D; its reflection hangs above it
const MARK = (() => {
  const st = (x, w, a = 0, b = 200, s = 15) =>
    `M${x - w / 2 - s},${a}Q${x - w / 2},${a + 5} ${x - w / 2},${a + 36}V${b - 36}Q${x - w / 2},${b - 5} ${x - w / 2 - s},${b}Q${x},${b - 7} ${x + w / 2 + s},${b}Q${x + w / 2},${b - 5} ${x + w / 2},${b - 36}V${a + 36}Q${x + w / 2},${a + 5} ${x + w / 2 + s},${a}Q${x},${a + 7} ${x - w / 2 - s},${a}Z`;
  const dia = (a, y, b, h = 5) =>
    `M${a},${y}Q${(a + b) / 2 - 14},${y - 1} ${(a + b) / 2},${y - h * 2.2}Q${(a + b) / 2 + 14},${y - 1} ${b},${y}Q${(a + b) / 2 + 14},${y + 1} ${(a + b) / 2},${y + h * 2.2}Q${(a + b) / 2 - 14},${y + 1} ${a},${y}Z`;
  const A = x =>
    `M${x + 78},-16 L${x + 154},172Q${x + 160},194 ${x + 176},200Q${x + 146},193 ${x + 112},200Q${x + 130},192 ${x + 124},174L${x + 70},34 L${x + 24},166Q${x + 16},192 ${x + 40},200Q${x + 16},194 ${x - 8},200Q${x + 6},192 ${x + 15},168Z M${x + 74},118a10.500,10.500 0 1 0 .1,0Z M${x + 72.8},66h2.400v52h-2.400Z`;
  const H = st(30, 25) + st(142, 25) + dia(44, 100, 128),
    D = `M352,0Q372,4 372,36V164Q372,196 352,200H424C492,200 524,156 524,100S492,0 424,0Z M398,10H420C466,10 494,46 494,100S466,190 420,190H398Z M440,40Q462,100 440,160Q418,100 440,40Z`,
    L = st(748, 25) + `M756,200Q796,196 830,190Q846,178 852,146Q856,180 848,206Q800,199 748,200Z`;
  const all = `<path d="${H}"/><path d="${A(178)}"/><path fill-rule="evenodd" d="${D}"/><path d="${A(538)}"/><path d="${L}"/>`;
  let n = 0;
  return () => {
    const id = 'mk' + n++;
    return `<svg class="mark" viewBox="0 -150 860 372" role="img" aria-label="Hadal"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset="1" stop-color="#fff" stop-opacity=".42"/></linearGradient><mask id="${id}"><rect x="-10" y="-150" width="880" height="122" fill="url(#${id}g)"/></mask></defs><g id="${id}l">${all}</g><g mask="url(#${id})"><g transform="translate(0,-32) scale(1,-.62)" fill="#8fded8">${all}</g></g><path d="M-4,-25Q215,-29 430,-24T864,-25Q650,-22 430,-21T-4,-25Z" fill="#8fded8" opacity=".75"/></svg>`;
  };
})();
const UI = {
  hintQ: null,
  shown: {},
  foes: [],
  sayT: 0,
  dev: 'key',
  build() {
    const fl = '<svg viewBox="0 0 22 30"><path d="M11 0c1 6 9 9 9 18a9 9 0 0 1-18 0c0-4 3-6 4-10 2 1 2.500 3 2.500 5C10.500 10 11 5 11 0z"/></svg>';
    $('#stage').insertAdjacentHTML(
      'beforeend',
      `
<div id="probe"></div><div id="touch"><div class="stk" id="sl"><i></i></div><div class="stk" id="sr"><i></i></div>${['atk', 'roll', 'heavy', 'flare', 'heal', 'lock'].map(a => `<button data-a="${a}" class="${a}" aria-label="${a}">${ico(a)}</button>`).join('')}</div>
<div id="hud" class="lay off"><div id="me"><div class="bar" id="hp"><u></u><b></b></div><div class="bar" id="st"><b></b></div><div id="fl">${fl + fl + fl}</div></div><div id="boss" class="off"><span></span><div class="bar"><u></u><b></b></div><em></em></div>${'<div class="foe off"><u></u><b></b></div>'.repeat(3)}</div>
<div class="cb t"></div><div class="cb b"></div>
<div class="lay" id="msgs"><div id="hint" class="off"></div><button id="use" class="off"></button><div id="say" class="off"></div><div id="place" class="off"></div><div id="name" class="off"></div><div id="ban" class="off"></div><div id="big" class="off"></div></div>
<button id="skip" class="off">Skip</button><button id="pz" class="off" aria-label="Pause"><svg viewBox="0 0 20 20"><path d="M4 2h4v16H4zM12 2h4v16h-4z"/></svg></button>
<div id="title" class="lay off">${MARK()}<p class="tag">The sea did not drain. It rose.</p><div class="acts"><button class="go" id="go">${LET('Descend')}</button><button class="alt" id="turn"></button><button class="alt" id="snd"></button><p class="keys">W A S D and mouse. Left click strikes, right click drops the anchor, Space rolls, F raises the lantern, R drinks, Tab locks on. A gamepad works too.</p></div></div>
<div id="pause" class="lay sheet off"><h2>${LET('Held breath')}</h2><ul class="tl"><li><i class="s"></i>Walk. Hold it at the edge to run</li><li><i class="s"></i>Look around</li>${[
        ['atk', 'Strike. Three blows chain'],
        ['heavy', 'Drop the anchor. Hold to charge'],
        ['roll', 'Roll through a swing'],
        ['flare', 'Flare the lantern as a blow lands'],
        ['heal', 'Drink the light to mend'],
        ['lock', 'Watch one foe'],
      ]
        .map(([k, t]) => `<li><span class="ico">${ico(k)}</span>${t}</li>`)
        .join(
          '',
        )}</ul><dl><dt>Move</dt><dd>W A S D, Shift to sprint</dd><dt>Strike, chain</dt><dd>Left click or J</dd><dt>Drop the anchor</dt><dd>Right click or K, hold to charge</dd><dt>Roll</dt><dd>Space</dd><dt>Lantern flare</dt><dd>F or Q</dd><dt>Drink the light</dt><dd>R</dd><dt>Lock on</dt><dd>Tab or wheel</dd></dl><div class="row"><button class="go" id="res">${LET('Resume')}</button></div><div class="row"><button class="alt" id="ql"></button><button class="alt" id="snd2"></button><button class="alt" id="turn2"></button><button class="alt" id="rst">Restart</button></div></div>
<div id="end" class="lay sheet off"><h2>${LET('The first fathom is sounded')}</h2><p id="endp"></p><button class="go" id="again">${LET('Descend again')}</button></div><div id="fade"></div>`,
    );
    this.el = {};
    for (const i of [
      'hud',
      'hp',
      'st',
      'fl',
      'boss',
      'hint',
      'use',
      'say',
      'place',
      'name',
      'ban',
      'big',
      'skip',
      'pz',
      'title',
      'pause',
      'end',
      'fade',
      'touch',
      'me',
    ])
      this.el[i] = $('#' + i);
    this.fb = [...document.querySelectorAll('.foe')];
    const on = (i, f) =>
      $('#' + i).addEventListener('click', e => {
        e.stopPropagation();
        f();
      });
    on('go', () => this.start());
    on('turn', () => this.turn());
    on('turn2', () => this.turn());
    on('snd', () => this.sound());
    on('snd2', () => this.sound());
    on('res', () => this.pause(false));
    on('pz', () => this.pause(true));
    on('rst', () => {
      this.pause(false);
      G.restart();
    });
    on('again', () => {
      this.vis('end', 0);
      G.restart();
    });
    on('skip', () => this.skip());
    on('use', () => G.use());
    on('ql', () => {
      App.cycleQuality();
      this.labels();
    });
    this.labels();
    Input.bindTouch(this.el.touch);
    this.lay();
  },
  labels() {
    const t = Stage.rot ? 'Play upright' : 'Turn the phone sideways';
    const port = document.documentElement.clientWidth < document.documentElement.clientHeight && matchMedia('(pointer:coarse)').matches;
    for (const i of ['turn', 'turn2']) {
      $('#' + i).textContent = t;
      $('#' + i).style.display = port ? '' : 'none';
    }
    for (const i of ['snd', 'snd2']) $('#' + i).textContent = Snd.muted ? 'Sound is off' : 'Sound is on';
    $('#ql').textContent = 'Picture: ' + App.qname();
  },
  turn() {
    Stage.rot = !Stage.rot;
    App.resize();
    this.labels();
    this.lay();
  },
  sound() {
    Snd.unlock();
    Snd.mute(!Snd.muted);
    this.labels();
  },
  lay() {
    // buttons sit on an arc round the right stick, under the thumb; everything clears notches and bars
    const c = getComputedStyle($('#probe')),
      n = k => parseFloat(c[k]) || 0,
      il = n('paddingLeft'),
      ir = n('paddingRight'),
      ib = n('paddingBottom'),
      small = Stage.h < 460,
      slim = Stage.w < 520,
      base = max(small ? 14 : 26, ib ? ib + (small ? 0 : 6) : 0);
    const put = (e, side, x, y, s) => {
        e.style[side] = x - s / 2 + 'px';
        e.style[side === 'left' ? 'right' : 'left'] = 'auto';
        e.style.bottom = y - s / 2 + 'px';
        e.style.width = e.style.height = s + 'px';
      },
      q = k => document.querySelector('#touch .' + k),
      lx = il + 86,
      ly = base + 62,
      rx = ir + 78,
      ry = base + 54;
    put($('#sl'), 'left', lx, ly, 124);
    put($('#sr'), 'right', rx, ry, 108);
    const P = slim
        ? { atk: [131, 114, 72], roll: [177, 110, 58], heavy: [79, 114, 56], flare: [102, 180, 56] }
        : { atk: [132, 112, 72], roll: [178, 112, 58], heavy: [88, 112, 56], flare: [134, 186, 56] },
      L = slim ? { heal: [100, 120, 54], lock: [51, 124, 50] } : { heal: [80, 118, 54], lock: [38, 120, 50] };
    for (const k in P) {
      const [a, r, s] = P[k];
      put(q(k), 'right', rx - cos(a * D2R) * r, ry + sin(a * D2R) * r, s);
    }
    for (const k in L) {
      const [a, r, s] = L[k];
      put(q(k), 'left', lx + cos(a * D2R) * r, ly + sin(a * D2R) * r, s);
    }
  },
  vis(k, v) {
    this.el[k].classList.toggle('off', !v);
  },
  device(d) {
    this.dev = d;
    if (this.hintNow) this.renderHint(this.hintNow);
    this.labels();
  },
  start() {
    Snd.unlock();
    Snd.play('ui', {});
    G.begin();
  },
  pause(v) {
    if (v && (G.mode !== 'play' || App.paused)) return;
    App.paused = v;
    this.vis('pause', v);
    document.body.classList.toggle('held', v);
    if (v) {
      try {
        document.exitPointerLock();
      } catch (e) {}
    }
    Snd.pause(v);
    this.labels();
  },
  key(c) {
    if (G.mode === 'title') {
      if (/Enter|Space|KeyE/.test(c)) {
        this.start();
        return true;
      }
      return false;
    }
    if (c === 'Escape' || c === 'KeyP') {
      this.pause(!App.paused);
      return true;
    }
    if (App.paused) {
      if (c === 'Enter' || c === 'Space') this.pause(false);
      return true;
    }
    if (G.cine && G.cine.skip && G.cine.t > 0.8 && /Enter|Space|KeyE/.test(c)) {
      this.skip();
      return true;
    }
    return false;
  },
  skip() {
    const c = G.cine;
    if (!c || !c.skip) return;
    c.skip = 0;
    this.fade(1, 250);
    setTimeout(() => {
      G.later = [];
      const b = G.boss;
      if (b.dormant) b.intro();
      b.ct = 7.4;
      b.y = 0;
      b.set('hunt');
      this.vis('name', 0);
      G.cine = null;
      if (c.end) c.end();
      if (Snd.music) Snd.music('boss');
      this.fade(0, 500);
    }, 280);
  },
  title(v) {
    this.vis('title', v);
    if (v) {
      this.vis('hud', 0);
      this.vis('pz', 0);
      this.fade(0, 1600);
    }
    this.touchLive();
  },
  touchLive() {
    this.el.touch.classList.toggle('live', G.mode === 'play' && !G.cut && !G.player.dead);
  },
  bars(v) {
    document.body.classList.toggle('cine', v);
    if (v) {
      this.vis('hud', 0);
      this.vis('pz', 0);
      this.vis('use', 0);
      this.hintNow = null;
      this.vis('hint', 0);
    }
    this.touchLive();
  },
  hud(v) {
    this.vis('hud', v);
    this.vis('pz', v);
    this.touchLive();
  },
  fade(v, ms) {
    const f = this.el.fade;
    f.style.transition = `opacity ${ms}ms`;
    f.style.opacity = v;
  },
  say(t, d) {
    const e = this.el.say;
    e.textContent = t;
    this.vis('say', 1);
    clearTimeout(this.sy);
    this.sy = setTimeout(() => this.vis('say', 0), d * 1000);
  },
  place(a, b) {
    const e = this.el.place;
    e.innerHTML = `<b>${LET(a)}</b><span></span>`;
    e.lastChild.textContent = b;
    this.vis('place', 1);
    this.hintNow = null;
    this.vis('hint', 0);
    this.hw = 4.2;
    clearTimeout(this.pt);
    this.pt = setTimeout(() => this.vis('place', 0), 3400);
  },
  bossName(a, b) {
    const e = this.el.name;
    e.innerHTML = `<b>${LET(a)}</b><span>${LET(b)}</span>`;
    this.vis('name', 1);
    clearTimeout(this.nt);
    this.nt = setTimeout(() => this.vis('name', 0), 3000);
  },
  banner(t, d, sm) {
    const e = this.el.ban;
    e.innerHTML = LET(t);
    e.classList.toggle('sm', !!sm);
    this.vis('ban', 1);
    clearTimeout(this.bt);
    this.bt = setTimeout(() => this.vis('ban', 0), d * 1000);
  },
  toast() {
    this.banner('Light breaks the blow', 1.1, 1);
  },
  died() {
    this.vis('hud', 0);
    this.vis('hint', 0);
    const e = this.el.big;
    e.className = 'dead off';
    e.innerHTML = LET('The sea keeps you');
    void e.offsetWidth;
    e.classList.remove('off');
    setTimeout(() => this.vis('big', 0), 4300);
    this.touchLive();
  },
  victory() {
    const e = this.el.big;
    e.className = 'win off';
    e.innerHTML = LET('The depth is sounded');
    void e.offsetWidth;
    e.classList.remove('off');
    setTimeout(() => this.vis('big', 0), 5200);
  },
  end(o) {
    const m = floor(o.time / 60),
      s = floor(o.time % 60);
    $('#endp').textContent =
      `You reached the leviathan's heart in ${m ? m + (m === 1 ? ' minute ' : ' minutes ') : ''}${s} seconds${o.deaths ? `, and the sea kept you ${o.deaths === 1 ? 'once' : o.deaths + ' times'}` : ' without drowning'}. Below the skull a stair goes on, deeper.`;
    this.bars(false);
    this.vis('hud', 0);
    this.vis('pz', 0);
    this.vis('end', 1);
    this.touchLive();
    try {
      document.exitPointerLock();
    } catch (e) {}
  },
  reset() {
    this.shown = {};
    this.hintNow = null;
    this.vis('hint', 0);
  },
  deny() {
    this.el.me.classList.remove('deny');
    void this.el.me.offsetWidth;
    this.el.me.classList.add('deny');
  },
  healPulse() {
    const h = this.el.hp;
    h.classList.remove('heal');
    void h.offsetWidth;
    h.classList.add('heal');
  },
  boss(f) {
    this.bf = f;
    if (f) {
      this.el.boss.firstElementChild.innerHTML = LET(f.name);
    }
    this.vis('boss', !!f);
    document.body.classList.toggle('bossing', !!f);
  },
  use(t) {
    if (t === this.ut) return;
    this.ut = t;
    if (t) this.el.use.innerHTML = (Input.touch ? '' : `<kbd>${this.dev === 'pad' ? 'A' : 'E'}</kbd>`) + `<span>${t}</span>`;
    this.vis('use', !!t);
  },
  // ── tutorial prompts, one at a time
  T: {
    move: {
      k: ['W', 'A', 'S', 'D'],
      p: ['Left stick'],
      t: ['Left stick'],
      x: 'Walk',
      on: () => G.stage === 0,
      ok: () => hypot(G.player.pos[0], G.player.pos[2] - 0.9) > 3.2,
    },
    look: {
      k: ['Mouse'],
      p: ['Right stick'],
      t: ['Right stick'],
      x: 'Look around',
      on: () => UI.shown.move === 2,
      ok: () => (G.did.look || 0) > 0.5,
    },
    atk: {
      k: ['Left click'],
      p: ['RB'],
      i: 'atk',
      x: 'Strike. Three blows chain',
      on: () => UI.awake(G.c1),
      ok: () => (G.did.atk || 0) >= 3 || G.c1.dead,
    },
    roll: {
      k: ['Space'],
      p: ['B'],
      i: 'roll',
      x: 'Roll through its swing',
      on: () => UI.shown.atk === 2 && UI.awake(G.c1),
      ok: () => G.did.rolled || G.c1.dead,
    },
    lock: { k: ['Tab'], p: ['R3'], i: 'lock', x: 'Lock on', on: () => !Input.auto && UI.shown.roll === 2 && G.combat, ok: () => G.did.lock },
    heavy: {
      k: ['Right click'],
      p: ['RT'],
      i: 'heavy',
      x: 'Drop the anchor. Hold to charge',
      on: () => UI.shown.roll === 2 && G.combat,
      ok: () => G.did.heavy,
    },
    heal: {
      k: ['R'],
      p: ['X'],
      i: 'heal',
      x: 'Drink the light to mend',
      on: () => G.player.hp < 62 && G.player.flask > 0,
      ok: () => G.player.hp > 70 || !G.player.flask,
      pr: 1,
    },
    flare: {
      k: ['F'],
      p: ['LB'],
      i: 'flare',
      x: 'Raise the lantern as its blow lands',
      on: () => UI.awake(G.c2) || UI.awake(G.c3),
      ok: () => G.did.parry || (G.c2.dead && G.c3.dead),
      pr: 0.5,
    },
    ripo: {
      k: ['Left click'],
      p: ['RB'],
      i: 'atk',
      x: 'It is open. Run it through',
      on: () => G.foes.some(f => f.open > 0 && !f.dead),
      ok: () => !G.foes.some(f => f.open > 0 && !f.dead),
      pr: 2,
    },
    boss: {
      k: ['F'],
      p: ['LB'],
      i: 'flare',
      x: 'Lantern light bursts her pearls',
      on: () => G.boss.pearls.length > 0,
      ok: () => !G.boss.pearls.length,
      pr: 1,
    },
  },
  awake: f => f && !f.dead && !f.dormant,
  hintOnce() {},
  tutor(dt) {
    if (G.cut || G.player.dead) {
      if (this.hintNow) {
        this.hintNow = null;
        this.vis('hint', 0);
      }
      return;
    }
    const T = this.T,
      n = this.hintNow;
    if (n) {
      this.ht += dt;
      const h = T[n];
      if ((h.ok() && this.ht > 0.5) || this.ht > 14 || (!h.on() && this.ht > 1.2)) {
        if (h.ok() || this.ht > 14) this.shown[n] = 2;
        this.hintNow = null;
        this.vis('hint', 0);
        this.hw = 0.45;
      } else {
        for (const k in T)
          if (k !== n && (T[k].pr || 0) > (h.pr || 0) && this.shown[k] !== 2 && T[k].on()) {
            this.hintNow = null;
            this.vis('hint', 0);
            this.hw = 0;
          }
      }
    } else {
      this.hw = (this.hw || 0) - dt;
      if (this.hw > 0) return;
      let b = null;
      for (const k in T) {
        const h = T[k];
        if (this.shown[k] === 2 && k !== 'ripo') continue;
        if (h.ok() && k !== 'ripo' && k !== 'heal' && k !== 'boss') {
          this.shown[k] = 2;
          continue;
        }
        if (h.on() && (!b || (h.pr || 0) > (T[b].pr || 0))) b = k;
      }
      if (b) {
        if (b === 'ripo' && (this.rn = (this.rn || 0) + 1) > 3 && !this._r) {
          this._r = 1;
        }
        if (b === 'ripo' && this.rn > 4) return;
        this.hintNow = b;
        this.ht = 0;
        this.renderHint(b);
        this.vis('hint', 1);
      }
    }
  },
  renderHint(k) {
    const h = this.T[k],
      g =
        this.dev === 'touch' || Input.touch
          ? h.i
            ? `<span class="ico">${ico(h.i)}</span>`
            : `<kbd>${h.t[0]}</kbd>`
          : (this.dev === 'pad' ? h.p : h.k).map(x => `<kbd>${x}</kbd>`).join('');
    this.el.hint.innerHTML = g + `<span>${h.x}</span>`;
  },
  update() {
    const p = G.player,
      s = (e, v) => {
        v = max(0, v);
        if (e._v !== v) {
          e._v = v;
          e.style.transform = `scaleX(${v.toFixed(3)})`;
        }
      };
    const [hu, hb] = this.el.hp.children;
    s(hb, p.hp / p.maxHp);
    s(hu, p.ghost / p.maxHp);
    s(this.el.st.firstElementChild, p.st / 100);
    this.el.st.classList.toggle('low', p.st < 12);
    [...this.el.fl.children].forEach((f, i) => f.classList.toggle('u', i >= p.flask));
    if (this.bf) {
      const f = this.bf,
        b = this.el.boss.children[1].children;
      s(b[1], f.hp / f.maxHp);
      s(b[0], f.ghost / f.maxHp);
      s(this.el.boss.lastElementChild, f.open > 0 ? 1 : f.stance / f.stanceMax);
      this.el.boss.classList.toggle('red', !!f.phase2);
    }
    let i = 0;
    if (G.mode === 'play' && !G.cut)
      for (const f of [G.c1, G.c2, G.c3]) {
        const e = this.fb[i++];
        const vis = f && !f.dead && !f.dormant && (f.seen > 0 || p.lock === f);
        if (vis) {
          const q = f.rig.P[5],
            v = m4pt(R.cam.VP, [q[0], q[1] + 0.48, q[2]]);
          if (v[3] > 0 && abs(v[0]) < 1.1) {
            e.style.transform = `translate(${((v[0] * 0.5 + 0.5) * Stage.w - 38).toFixed(1)}px,${((0.5 - v[1] * 0.5) * Stage.h).toFixed(1)}px)`;
            s(e.lastElementChild, f.hp / f.maxHp);
            s(e.firstElementChild, f.ghost / f.maxHp);
            e.classList.remove('off');
            continue;
          }
        }
        e.classList.add('off');
      }
    else for (const e of this.fb) e.classList.add('off');
    this.vis('skip', !!(G.cine && G.cine.skip && G.cine.t > 0.8));
    const L = G.mode === 'play' && !G.cut && !p.dead;
    if (L !== this._l) {
      this._l = L;
      this.touchLive();
    }
  },
};

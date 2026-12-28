// ───────────────────────── interface: what lies over the picture while you play ─────────────────────────
const $ = s => document.querySelector(s);
const ICON = {
  atk: '<path d="M4 20 19 5l1-3-3 1L4 17zM3 14l7 7M6 18l-3 3"/>',
  heavy: '<path d="M12 6v15M5 13c0 5 3 8 7 8s7-3 7-8l-3 2M5 13l3 2M8 9h8"/><circle cx="12" cy="4" r="2"/>',
  roll: '<path d="M20 12a8 8 0 1 1-3-6.200M20 3v5h-5"/><path d="M12 9a3 3 0 1 0 3 3"/>',
  flare: '<path d="M9 9h6l1 9H8zM10 6h4M12 3v3M12 12v3M3 12h2M19 12h2M5 5l1.500 1.500M19 5l-1.500 1.500"/>',
  cast: '<path d="M3 4.500a1.800 1.800 0 1 0 3.600 0 1.800 1.800 0 1 0-3.600 0M6.500 7a1.800 1.800 0 1 0 3.400 1.200A1.800 1.800 0 1 0 6.500 7M9.800 10.300l7.700 7.700M12.500 19.500c2.800 1.800 6.300.9 7.700-1.700 1.200-2.200.8-4.700-.9-6.300l-.4 2.900M12.500 19.500l2.900-.3"/>',
  heal: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 1.500 2 1.500 3C12 8 12 5 12 2z"/>',
  lock: '<circle cx="12" cy="12" r="3"/><path d="M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7z"/>',
  back: '<path d="M20 12H5M11 5l-7 7 7 7"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  begin: '<path d="M12 2v13M12 15a3.200 3.200 0 1 0 .01 0M5 2h14M7.500 5h9"/>',
  kept: '<path d="M4 5c3-1.200 6-.8 8 1 2-1.800 5-2.200 8-1v14c-3-1.200-6-.8-8 1-2-1.800-5-2.200-8-1zM12 6v14"/>',
  gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v4M12 17.500v4M2.500 12h4M17.500 12h4M5.300 5.300l2.800 2.800M15.900 15.900l2.800 2.800M18.700 5.300l-2.800 2.800M8.100 15.900l-2.800 2.800"/>',
  turn: '<rect x="8" y="3" width="8" height="13" rx="1.500"/><path d="M4 14a8 8 0 0 0 8 7M4 14l-1.500 3M4 14l3 1.500"/>',
  copy: '<path d="M12 15V3M8 6.500 12 2.500l4 4M6 10H4.500v11h15V10H18"/>',
  open: '<path d="M12 3v12M8 11.500l4 4 4-4M4.500 14v7h15v-7"/>',
  whole:
    '<path d="M9 9h6l1.500 10h-9zM10 6h4M12 3.500V6M9.500 19v2h5v-2"/><path d="M3 21c2-1 2-1 3-1M21 21c-2-1-2-1-3-1M12 12.500c1 1.500 1.500 2.200 1.500 3a1.500 1.500 0 0 1-3 0c0-.8.5-1.500 1.500-3z"/>',
  chart: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  last: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 15.500h4"/>',
  book: '<path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 7h6M9 10h4"/>',
  sinker: '<path d="M12 2v4M9.500 6h5l2.500 12c-1 3-9 3-10 0zM10 10h4"/>',
  rise: '<path d="M12 21V6M6 11.500 12 5l6 6.500M8 21h8"/>',
  ear: '<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500zM16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>',
  hush: '<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500zM16.500 9.500l5 5M21.500 9.500l-5 5"/>',
  bell: '<path d="M12 3a5 5 0 0 1 5 5c0 5 2 7 3 8H4c1-1 3-3 3-8a5 5 0 0 1 5-5zM10 19a2 2 0 0 0 4 0M12 1.500V3"/>',
  breath: '<path d="M3 9h10a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h8a2.500 2.500 0 1 1-2.500 2.500"/>',
  hammer: '<path d="M13 8 4 17l3 3 9-9M11 5l8 8 2.500-2.500-3-3 .5-2.500L16 2.500z"/>',
  hand: '<path d="M8 12V5a1.600 1.600 0 0 1 3.200 0v5V3.600a1.600 1.600 0 0 1 3.200 0V10 5a1.600 1.600 0 0 1 3.200 0v9c0 4-2.300 7-6 7-3 0-4.400-1.500-6-4l-2.300-3.800c-.9-1.600 1.200-2.700 2.200-1.500z"/>',
  talk: '<path d="M4 4h16v12h-8l-5 4.500V16H4z"/><path d="M8 8.500h8M8 11.500h5"/>',
  pearl: '<circle cx="12" cy="12" r="6"/><path d="M9.500 10a3 3 0 0 1 2-1.500"/>',
};
const ico = k => `<svg class="g" viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ICON.pearl}</svg>`;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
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
  hintNow: null,
  shown: {},
  dev: 'key',
  build() {
    const fl = '<svg viewBox="0 0 22 30"><path d="M11 0c1 6 9 9 9 18a9 9 0 0 1-18 0c0-4 3-6 4-10 2 1 2.500 3 2.500 5C10.500 10 11 5 11 0z"/></svg>';
    this.flame = fl;
    $('#stage').insertAdjacentHTML(
      'beforeend',
      `
<div id="probe"></div><div id="touch"><div class="stk" id="sl"><i></i></div><div class="stk" id="sr"><i></i></div>${Object.keys(this.NAME)
        .map(a => `<button data-a="${a}" class="${a}" aria-label="${this.NAME[a]}">${ico(a)}</button>`)
        .join('')}</div>
<div id="hud" class="lay off"><div id="needle" hidden><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><path d="M20 4L27 27 20 23 13 27Z"/></svg><span></span></div><div id="me"><div class="gauge" id="hp" role="meter" aria-label="Life"><span><u></u><b></b></span></div><div id="st"><b></b><i></i></div><div class="belt"><div id="fl"></div><div id="nc" class="nc off"></div></div><div id="dare" class="off"></div><span id="frame-rate" hidden></span></div><div id="boss" class="off"><div></div><div class="gauge cold"><span><u></u><b></b></span></div><em></em></div>${'<div class="foe gauge off"><span><u></u><b></b></span><em></em></div>'.repeat(3)}</div>
<div class="cb t"></div><div class="cb b"></div>
<div class="lay" id="forks"></div><div class="lay" id="msgs"><button id="use" class="off"></button><div id="place" class="off"></div><div id="name" class="off"></div><div id="ban" class="off"></div><div id="big" class="off"></div><div id="kept" class="off">Written down</div></div>
<button id="skip" class="off">Skip</button><button id="cz" class="off" aria-label="Chart">${ico('chart')}</button><button id="pz" class="off" aria-label="Pause"><svg viewBox="0 0 20 20"><path d="M4 2h4v16H4zM12 2h4v16h-4z"/></svg></button>
${this.titleHtml()}<div id="fade"></div><div id="away" class="lay off"><i></i><p></p></div><div id="layers"></div><div class="lay" id="told"><div id="hint" class="off"></div><div id="over"><div id="notes" aria-live="polite"></div><div id="say" class="sub off" aria-live="polite" aria-atomic="true"><p></p></div></div></div>`,
    );
    this.el = {};
    for (const e of document.querySelectorAll('#stage [id]')) this.el[e.id] = e;
    this.fb = [...document.querySelectorAll('.foe')];
    const on = (i, f) =>
      $('#' + i).addEventListener('click', e => {
        e.stopPropagation();
        f();
      });
    on('pz', () => this.pause(true));
    on('cz', () => this.chart());
    on('skip', () => this.skip());
    on('use', () => G.use());
    this.titleOn(on);
    Input.bindTouch(this.el.touch);
    this.lay();
    Bus.on('saved', o => o.why !== 'away' && this.keptNow(o.ok));
    Bus.on('nacre', d => G.mode === 'play' && this.nacre(d.all, 0, d.n));
    Bus.on('pickup', d => this.found(d));
  },
  NAME: {
    atk: 'Strike',
    roll: 'Roll',
    heavy: 'Heavy strike',
    flare: 'Raise the lantern',
    cast: 'Throw the anchor',
    heal: 'Drink light',
    lock: 'Lock on',
  },
  // ───── where the thumbs find things
  lay() {
    if (!this.el || !this.el.probe) return;
    // buttons sit on an arc round the stick of the striking hand; everything clears notches and bars
    const c = getComputedStyle(this.el.probe),
      n = k => parseFloat(c[k]) || 0,
      left = Opt.get('hand') === 'left',
      il = n(left ? 'paddingRight' : 'paddingLeft'),
      ir = n(left ? 'paddingLeft' : 'paddingRight'),
      ib = n('paddingBottom'),
      small = Stage.h < 460,
      slim = Stage.w < 520,
      base = max(small ? 14 : 26, ib ? ib + (small ? 0 : 6) : 0),
      // Leave the top strip free for the gauges and two lines of speech.
      maxGrip = max(0.8, (Stage.h - base - 96) / 249),
      z = min(maxGrip, Opt.get('btn') * (slim ? min(1, (Stage.w - il - ir) / 375) : 1));
    // sides are named for a right-handed striker and swapped for a left-handed one
    const put = (e, side, x, y, s) => {
        const at = left ? (side === 'left' ? 'right' : 'left') : side;
        e.style[at] = x - s / 2 + 'px';
        e.style[at === 'left' ? 'right' : 'left'] = 'auto';
        e.style.bottom = y - s / 2 + 'px';
        e.style.width = e.style.height = s + 'px';
      },
      q = k => this.el.touch.querySelector('.' + k),
      lx = il + 24 + 62 * z,
      ly = base + 62 * z,
      rx = ir + 24 + 54 * z,
      ry = base + 54 * z;
    const style = Stage.el.style;
    // The dialogue slider is independent of menu magnification.
    style.setProperty('--speech', clamp(15.5 + (min(Stage.w, Stage.h) - 375) * 0.007, 15.5, 21) + 'px');
    style.setProperty('--grip', z);
    document.body.classList.toggle('compact', Stage.w < 700);
    if (this.S) this.layoutCaption();
    put(this.el.sl, 'left', lx, ly, 124 * z);
    put(this.el.sr, 'right', rx, ry, 108 * z);
    const P = slim
        ? { atk: [131, 114, 72], roll: [177, 110, 58], heavy: [79, 114, 56], flare: [112, 184, 54], cast: [87, 176, 54] }
        : { atk: [132, 112, 72], roll: [178, 112, 58], heavy: [88, 112, 56], flare: [134, 186, 56], cast: [107, 174, 54] },
      L = slim ? { heal: [100, 120, 54], lock: [51, 124, 50] } : { heal: [80, 118, 54], lock: [38, 120, 50] };
    for (const k in P) {
      const [a, r, s] = P[k];
      put(q(k), 'right', rx - cos(a * D2R) * r * z, ry + sin(a * D2R) * r * z, s * z);
    }
    // In landscape with the browser bars still open, the upper arc can
    // reach into the captions. Wrap the hook around to the outside.
    if (small && !slim && Stage.h - base < 295) {
      put(q('cast'), 'right', ir + 30, Stage.h - 85, 44);
      put(q('heavy'), 'right', rx, min(ry + 112 * z, Stage.h - 133), 56 * z);
      put(q('flare'), 'right', rx + 138 * z, min(ry + 128 * z, Stage.h - 118), 56 * z);
    }
    for (const k in L) {
      const [a, r, s] = L[k];
      put(q(k), 'left', lx + cos(a * D2R) * r * z, ly + sin(a * D2R) * r * z, s * z);
    }
  },
  vis(k, v) {
    this.el[k].classList.toggle('off', !v);
  },
  device(d) {
    this.dev = d;
    if (this.S) this.layoutCaption();
    if (this.hintNow) this.renderHint(this.hintNow);
    this.ut = undefined;
    this.labels();
  },
  // ───── the small sounds of choosing (tools/sound/recipes/menus.mjs). what: nothing for a choice, 1 for merely passing over one, or one of TICKS.
  // at: how far along a slider stands, 0..1
  TICKS: { 1: ['hover', 0.5], back: ['uiBack', 0.5], on: ['uiOn', 0.5], off: ['uiOff', 0.5], notch: ['uiNotch', 0.5], open: ['uiOpen', 0.45], shut: ['uiShut', 0.4], fold: ['fold', 0.5], note: ['note', 0.5], saved: ['save', 0.5], no: ['deny', 0.6], held: ['breathHeld', 0.6], free: ['breathFree', 0.6] },
  tick(what, at) {
    const [n, v] = this.TICKS[what] || ['ui', 0.5],
      t = performance.now();
    if (at !== undefined && t - this.notched < 55) return; // a slider that is thrown across does not rattle
    if (at !== undefined) this.notched = t;
    Snd.play(n, { v, r: at === undefined ? undefined : 0.84 + 0.4 * at });
  },
  key(c) {
    if (Layer.top || G.mode === 'title') return Layer.key(c);
    if (c === 'Escape' || c === 'KeyP') {
      this.pause(true);
      return true;
    }
    if (G.mode === 'play' && !G.cut) {
      const a = Opt.act[c];
      if (a === 'chart' && this.chart) return (this.chart(), true);
      if (a === 'book' && this.book) return (this.book(), true);
    }
    if (G.cine && G.cine.skip && G.cine.t > 0.8 && /Enter|Space|KeyE/.test(c)) {
      this.skip();
      return true;
    }
    return false;
  },
  skip() {
    if (!G.cine || !G.cine.skip || this.skipping) return;
    this.skipping = true;
    this.fade(1, 250);
    setTimeout(() => {
      this.skipping = false;
      this.sub(null);
      this.vis('name', 0);
      G.skipCine();
      this.fade(0, 500);
    }, 280);
  },
  touchLive() {
    this.el.touch.classList.toggle('live', G.mode === 'play' && !G.cut && !G.player.dead);
  },
  bars(v) {
    document.body.classList.toggle('cine', v);
    if (this.S) this.layoutCaption();
    if (v) {
      this.hud(0);
      this.vis('use', 0);
      this.unhint();
    }
    this.touchLive();
  },
  hud(v) {
    this.vis('hud', v);
    this.vis('pz', v);
    this.vis('cz', v);
    this.touchLive();
  },
  fade(v, ms) {
    const f = this.el.fade;
    f.style.transition = `opacity ${ms}ms`;
    f.style.opacity = v;
    this.faded = { v: +v, t: performance.now(), ms };
  },
  // is the screen black, or as good as that?
  dark() {
    const q = this.faded,
      t = q && performance.now() - q.t;
    return !!q && (q.v > 0.99 ? t > q.ms * 0.92 : q.v < 0.01 && t < min(110, q.ms * 0.15));
  },
  place(a, b) {
    const e = this.el.place;
    e.innerHTML = `<b>${LET(a)}</b><span></span>`;
    e.lastChild.textContent = b || '';
    this.vis('place', 1);
    this.unhint();
    this.hw = 4.2;
    this.placeTime = 2.7;
  },
  // side: beside a face that stands to the right (upright, under it), and not across the middle of the picture
  bossName(a, b, side) {
    const e = this.el.name;
    e.classList.toggle('side', !!side);
    e.innerHTML = `<b>${LET(a)}</b><span>${LET(b || '')}</span>`;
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
    if (!Opt.get('hints') || this.rn >= 4) this.banner('Parried', 0.9, 1);
  },
  // dying, and the words that go with it (the story may hand in a line of its own)
  died(line) {
    if (!line && typeof Story !== 'undefined' && Story.little) line = Story.little('died');
    this.vis('hud', 0);
    this.unhint();
    const e = this.el.big;
    e.className = 'dead off';
    e.innerHTML = LET('You drowned') + (line ? `<p>${esc(line)}</p>` : '') + `<small>${Input.touch ? 'Tap to go on' : 'Press any button to go on'}</small>`;
    e.onpointerdown = () => G.hurry();
    void e.offsetWidth;
    e.classList.remove('off');
    clearTimeout(this.gt);
    this.gt = setTimeout(() => this.vis('big', 0), 4300);
    this.touchLive();
  },
  // he is back, or on his way
  risen() {
    clearTimeout(this.gt);
    this.vis('big', 0);
  },
  victory(t) {
    const e = this.el.big;
    e.className = 'win off';
    e.innerHTML = LET(t || 'The depth is sounded');
    void e.offsetWidth;
    e.classList.remove('off');
    setTimeout(() => this.vis('big', 0), 5200);
  },
  reset() {
    this.shown = {};
    this.gone = this.rn = this.hw = this.idle = 0;
    this.rests = this.had = null;
    this.clearWords();
  },
  deny() {
    this.again(this.el.me, 'deny');
  },
  healPulse() {
    this.again(this.el.hp, 'heal');
  },
  again(e, c) {
    e.classList.remove(c);
    void e.offsetWidth;
    e.classList.add(c);
  },
  boss(f) {
    this.bf = f;
    if (f) this.el.boss.firstElementChild.innerHTML = LET(f.name);
    this.vis('boss', !!f);
    document.body.classList.toggle('bossing', !!f);
  },
  use(t) {
    if (t === this.ut) return;
    this.ut = t;
    if (t)
      this.el.use.innerHTML =
        (Input.touch ? '' : `<kbd>${this.dev === 'pad' ? this.pad('A') : Opt.cap(Opt.code.use)}</kbd>`) + `<span>${esc(t)}</span>`;
    this.vis('use', !!t);
  },
  // One message at a time. A notice waits for a free moment, then spends
  // its reading time only while visible. The same find refreshes one entry.
  // In a fight nobody reads: a notice shows its title for a breath and the rest of it when things are calm. now: all of it at once, because
  // the fight goes by it. wait: seconds of play it waits at the most. After that it is about something long past, and is dropped; again() then
  // takes back that he has been told, so that he is told the next time. ahead: it comes before whatever she has to tell him in peace
  notices: [],
  clearWords() {
    this.sub(null);
    this.unhint();
    this.notices.length = 0;
    this.el.notes.innerHTML = '';
    this.el.notes._q = null;
    this.placeTime = 0;
    for (const k of ['place', 'ban', 'name', 'big']) this.vis(k, 0);
  },
  note({ icon = 'pearl', svg = '', title, text = '', secs = 4.5, valid, now = false, wait = 45, again, ahead = false }) {
    const list = this.notices;
    const old = list.findIndex(q => q.title === title);
    const q = { title, text, svg: svg || ico(icon), secs, valid, wait, again, ahead, now: now || !text, brief: 2.2 };
    if (old >= 0) list[old] = q;
    else list.push(q);
    Story.firsts();
    this.showNote(0);
  },
  // somebody is in the middle of a notice: what she has to say can wait until he has read it (Story.may)
  reading() {
    const q = this.notices[0];
    return !!q && ((q.full && q.shown && !this.el.notes.hidden && this.el.notes._q === q) || (q.ahead && !q.full && !G.combat && (!q.valid || q.valid())));
  },
  // whatever has waited too long, or is no longer so, goes
  sift(dt) {
    const list = this.notices;
    for (let i = list.length - 1; i >= 0; i--) {
      const q = list[i];
      if (q.valid && !q.valid()) list.splice(i, 1);
      else if (!q.full && (q.wait -= dt) <= 0) {
        list.splice(i, 1);
        if (q.again) q.again();
      }
    }
    // nobody wants to stand and read four of them after a fight: the oldest that can be told again gives way
    for (let i = 0; i < list.length && list.filter(q => !q.full).length > 2; i++)
      if (!list[i].full && list[i].again) {
        list.splice(i, 1)[0].again();
        i--;
      }
  },
  showNote(dt) {
    const box = this.el.notes;
    const hidden = !!(this.S || (Opt.get('subs') && ((Story.run && !Story.run.told) || Story.soon())) || Layer.top || this.placeTime > 0 || G.cine || G.player?.dead);
    if (G.mode === 'play' && !Layer.top) this.sift(dt);
    const list = this.notices;
    // the one on the screen has its time, then the next has its turn: in a fight those that cannot wait, and the bare titles of the others
    let q = list[0];
    if (G.combat && !hidden) {
      q = list.find(q => q.now) || ((this.briefT = (this.briefT || 0) - dt) <= 0 && list.find(q => q.brief > 0)) || null;
      if (q && !q.now && (q.brief -= dt) <= 0) (q = null), (this.briefT = 5); // and not one title after the other
      else if (q && q.now && (q.secs -= dt) <= 0) list.splice(list.indexOf(q), 1), (q = null);
    } else if (!hidden)
      while (q && (q.secs -= dt) <= 0) {
        list.shift();
        q = list[0];
        dt = 0;
      }
    const none = hidden || !q,
      was = box._q;
    // Broken off by a fight or a voice: whoever has had time to read most of it is not shown it again, and nobody is shown it a third time
    if (was && was.full && (none || q !== was) && box._t === was.text) {
      if (was.seen > 3.4 || (was.cuts = (was.cuts || 0) + 1) > 1) listDrop(list, was);
      box._t = null;
    }
    if (box.hidden !== none) box.hidden = none;
    if (hidden) return;
    const text = q && (q.now || !G.combat) ? q.text : '';
    if (q && text === q.text) (q.full = true), (q.seen = (q.seen || 0) + dt);
    if (box._q === q && box._t === text) return;
    if (q && !q.shown) this.tick('note');
    if (q) q.shown = true;
    box._q = q;
    box._t = text;
    box.innerHTML = q ? '<div class="note">' + q.svg + '<b>' + esc(q.title) + '</b>' + (text ? '<span>' + esc(text) + '</span>' : '') + '</div>' : '';
  },
  // something picked up: relics speak for themselves, the rest is named here
  ITEM: {
    lead: ['sinker', 'The first of two weights', 'Find the other one, then ring the big bell at the Sounding Stair.'],
    tinwhistle: ['breath', 'A tin whistle', 'Take it to Corrow’s basket at a landing.'],
  },
  found(d) {
    const s = d && typeof Sinkers !== 'undefined' && Sinkers.defs[d.item];
    if (s && !Story.shop && !Story.busy) return this.note({ svg: relic(d.item), title: s.name, text: s.rule, secs: 7 });
    if (d && d.item === 'lead.vents')
      return this.note({ icon: 'sinker', title: 'The Foundry’s weight', text: 'The big bell doesn’t need it. The road further down will, when it opens.', secs: 7 });
    if (d && /^lead\./.test(d.item) && G.bothWeights())
      return this.note({ icon: 'sinker', title: 'You have both weights', text: 'Now ring the big bell, in the right-hand arch of the Sounding Stair.', secs: 7 });
    const q = d && this.ITEM[String(d.item).split('.')[0]];
    if (q) this.note({ icon: q[0], title: q[1], text: q[2], secs: 6 });
  },
  keptNow(ok) {
    if (G.mode !== 'play' || G.cut) return;
    this.el.kept.textContent = ok ? 'Saved' : 'Could not save';
    this.el.kept.classList.toggle('saved', !!ok);
    this.vis('kept', 1);
    this.tick(ok ? 'saved' : 'no');
    clearTimeout(this.kt);
    this.kt = setTimeout(() => this.vis('kept', 0), ok ? 1500 : 5000);
  },
  // nacre is shown when it changes, at beacons and while held
  nacre(n, stay, more) {
    this.el.nc.innerHTML = n + (more ? `<i>+${more}</i>` : '');
    this.vis('nc', 1);
    clearTimeout(this.nct);
    if (!stay) this.nct = setTimeout(() => this.vis('nc', 0), 5000);
  },
  // a picture of this moment, for the three descents and the book
  picture(w = 300, h = 200, q = 0.72) {
    try {
      R.render(G.focus || G.player.pos);
      const s = App.cv,
        c = document.createElement('canvas'),
        k = min(s.width / w, s.height / h);
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(s, (s.width - w * k) / 2, (s.height - h * k) * 0.45, w * k, h * k, 0, 0, w, h);
      return c.toDataURL('image/jpeg', q);
    } catch (e) {
      return null;
    }
  },
  // the names on a pad's buttons
  pad(b) {
    const g = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find(Boolean);
    return g && /dualsense|dualshock|054c|playstation/i.test(g.id)
      ? { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', View: 'Share' }[b] || b
      : b;
  },
  // ───── prompts for the first descent, one at a time. The story says each of them aloud too (Bus 'teach')
  T: {
    move: {
      a: ['fore', 'left', 'back', 'right'],
      p: ['Left stick'],
      t: 'Left thumb',
      x: 'Walk',
      on: () => !G.combat && (G.region === G.START ? G.script && G.script.stage === 0 && !Shoal.beyond : !!G.did.straight),
      ok: () => (UI.gone = (UI.gone || 0) + G.player.sp * 0.016) > 3,
    },
    look: { k: ['Mouse'], p: ['Right stick'], t: 'Right thumb', x: 'Look around', most: 16, on: () => UI.shown.move === 2, ok: () => (G.did.look || 0) > 0.5 },
    atk: { k: ['Left click'], p: ['RB'], i: 'atk', x: 'Strike, up to 3 in a row', on: () => UI.foeNear(), ok: () => (G.did.atk || 0) >= 3 },
    roll: { a: ['roll'], p: ['B'], i: 'roll', x: 'Roll through its swing', on: () => UI.shown.atk === 2 && UI.foeNear(), ok: () => G.did.rolled },
    lock: { a: ['lock'], p: ['R3'], i: 'lock', x: 'Lock on', on: () => !Input.auto && UI.shown.roll === 2 && G.combat, ok: () => G.did.lock },
    heavy: {
      k: ['Right click'],
      p: ['RT'],
      i: 'heavy',
      x: 'Hold, then let go: a heavy strike',
      on: () => UI.shown.roll === 2 && G.combat,
      ok: () => G.did.heavy,
    },
    heal: {
      a: ['heal'],
      p: ['X'],
      i: 'heal',
      x: 'Drink to heal',
      on: () => G.player.hp < G.player.maxHp * 0.62 && G.player.flask > 0,
      ok: () => G.player.hp > G.player.maxHp * 0.7 || !G.player.flask,
      pr: 1,
    },
    flare: {
      a: ['flare'],
      p: ['LB'],
      i: 'flare',
      x: 'Raise it as the blow lands to parry',
      on: () => UI.shown.heavy === 2 && (G.kills || 0) > 0 && UI.foeNear(),
      ok: () => G.did.parry,
      pr: 0.5,
    },
    cover: {
      a: ['flare'],
      p: ['LB'],
      i: 'flare',
      x: 'Hold it to cover your lantern',
      on: () => UI.shown.flare === 2 && !G.combat && Dark.chance(),
      ok: () => G.did.cover,
    },
    wild: {
      a: ['flare'],
      p: ['LB'],
      i: 'flare',
      x: 'Hold it to cover your lantern, and stand still',
      on: () => !G.combat && !Dark.on && Wild.beside(),
      ok: () => G.did.wild,
      pr: 0.2,
    },
    ripo: {
      k: ['Left click'],
      p: ['RB'],
      i: 'atk',
      x: 'Strike now!',
      on: () => G.foes.some(f => f.open > 0 && !f.dead),
      ok: () => !G.foes.some(f => f.open > 0 && !f.dead),
      pr: 2,
    },
    boss: {
      a: ['flare'],
      p: ['LB'],
      i: 'flare',
      x: 'Raise it to burst her pearls',
      on: () => !!(G.bossF && G.bossF.pearls && G.bossF.pearls.length),
      ok: () => !(G.bossF && G.bossF.pearls && G.bossF.pearls.length),
      pr: 1,
    },
    cast: {
      a: ['cast'],
      p: ['LT'],
      i: 'cast',
      x: 'Throw your anchor at a foe',
      on: () => typeof HC !== 'undefined' && !!HC.cast && UI.shown.flare === 2 && UI.foeNear(9),
      ok: () => G.did.cast,
    },
  },
  foeNear: (d = 12) => G.foes.some(f => !f.dead && !f.dormant && f.state !== 'sleep' && dist2(f.pos, G.player.pos) < d),
  awake: f => f && !f.dead && !f.dormant,
  hintOnce() {},
  unhint() {
    this.hintNow = null;
    this.vis('hint', 0);
  },
  tutor(dt) {
    if (G.cut || G.player.dead || G.useA || !Opt.get('hints')) {
      if (this.hintNow) this.unhint();
      return;
    }
    const T = this.T,
      n = this.hintNow;
    if (n) {
      this.ht += dt;
      const h = T[n],
        had = ((this.had = this.had || {})[n] = (this.had[n] || 0) + dt), // in all, however often something else was said in between
        done = this.ht > 14 || had > (h.most || 45);
      this.idle = h.on() ? 0 : (this.idle || 0) + dt; // a foe who takes one step back does not end the lesson
      if ((h.ok() && this.ht > 0.5) || done || (this.idle > 0.9 && this.ht > 1.2)) {
        if (h.ok() || done) this.shown[n] = 2;
        this.unhint();
        this.hw = 0.45;
        (this.rests = this.rests || {})[n] = n === 'ripo' ? 0 : G.time + 4; // and it does not come straight back
      } else
        for (const k in T)
          if (k !== n && (T[k].pr || 0) > (h.pr || 0) && this.shown[k] !== 2 && !(this.rests && this.rests[k] > G.time) && T[k].on()) {
            this.unhint();
            this.hw = 0;
          }
      return;
    }
    this.hw = (this.hw || 0) - dt;
    if (this.hw > 0) return;
    let b = null;
    for (const k in T) {
      const h = T[k];
      if (this.shown[k] === 2 && k !== 'ripo') continue;
      if (k !== 'ripo' && k !== 'heal' && k !== 'boss' && k !== 'move' && h.ok()) {
        this.shown[k] = 2;
        continue;
      }
      if (this.rests && this.rests[k] > G.time) continue;
      if (h.on() && (!b || (h.pr || 0) > (T[b].pr || 0))) b = k;
    }
    if (!b || (b === 'ripo' && (this.rn = (this.rn || 0) + 1) > 4)) return;
    this.hintNow = b;
    this.ht = 0;
    this.renderHint(b);
    this.vis('hint', 1);
    Bus.emit('teach', { what: b });
  },
  renderHint(k) {
    const h = this.T[k],
      g =
        this.dev === 'touch' || Input.touch
          ? h.i
            ? `<span class="ico">${ico(h.i)}</span>`
            : `<kbd>${this.thumb(h.t)}</kbd>`
          : (this.dev === 'pad' ? h.p.map(b => this.pad(b)) : h.k || h.a.map(a => Opt.cap(Opt.code[a]))).map(x => `<kbd>${x}</kbd>`).join('');
    const label = k === 'heavy' && Opt.get('charge') === 'tap' ? 'Tap twice for a heavy strike' : h.x;
    this.el.hint.innerHTML = g + '<span>' + esc(label) + '</span>';
  },
  thumb: t => (Opt.get('hand') === 'left' ? (t === 'Left thumb' ? 'Right thumb' : 'Left thumb') : t),
  // ───── every frame
  update(raw) {
    if (Save.live >= 0 && G.mode === 'play') Save.secs += raw;
    this.speak(raw);
    Plates.watch(raw);
    if (G.region === 'shoal' && G.mode === 'play' && !Shoal.beyond && G.player.pos[2] <= 114 && G.player.pos[2] > (Chart.far || 0)) Chart.far = G.player.pos[2];
    const p = G.player,
      E = this.el,
      s = (e, v) => {
        v = max(0, min(1, v || 0));
        if (e._v === undefined || abs(e._v - v) > 0.002 || (v === 0) !== (e._v === 0)) {
          e._v = v;
          e.style.transform = `scaleX(${v.toFixed(3)})`;
        }
      };
    const hp = E.hp.firstElementChild.children;
    s(hp[1], p.hp / p.maxHp);
    s(hp[0], p.ghost / p.maxHp);
    const st = sat(p.st / (p.maxSt || 100)),
      sb = E.st.children;
    s(sb[0], st);
    if (abs((sb[1]._v || 0) - st) > 0.002) {
      sb[1]._v = st;
      sb[1].style.transform = `translateX(${((st - 1) * 100).toFixed(1)}%)`;
    }
    if (this._low !== st < 0.12) E.st.classList.toggle('low', (this._low = st < 0.12));
    // the gauges grow with the levels raised at beacons
    const w = min(1.6, p.maxHp / 100);
    if (this._w !== w) E.hp.style.setProperty('--w', (this._w = w));
    const fk = p.flask + '/' + p.maxFlask;
    if (this._fk !== fk) {
      this._fk = fk;
      if (E.fl.children.length !== p.maxFlask) E.fl.innerHTML = this.flame.repeat(p.maxFlask);
      [...E.fl.children].forEach((f, i) => f.classList.toggle('u', i >= p.flask));
      const b = E.touch.querySelector('.heal');
      b.classList.toggle('dim', !p.flask);
    }
    if (this._dk !== Dark.on) E.touch.querySelector('.flare').classList.toggle('shut', (this._dk = Dark.on));
    if (this.bf) {
      const f = this.bf,
        b = E.boss.children[1].firstElementChild.children;
      s(b[1], f.hp / f.maxHp);
      s(b[0], f.ghost / f.maxHp);
      s(E.boss.lastElementChild, f.open > 0 ? 1 : f.stance / f.stanceMax);
      if (this._red !== !!f.phase2) E.boss.children[1].classList.toggle('red', (this._red = !!f.phase2));
    }
    this.foeBars(s);
    this.drift(raw);
    this.needle(raw);
    this.between(raw);
    const sk = !!(G.cine && G.cine.skip && G.cine.t > 0.8);
    if (sk !== this._sk) this.vis('skip', (this._sk = sk));
    const L = G.mode === 'play' && !G.cut && !p.dead;
    if (L !== this._l) {
      this._l = L;
      this.touchLive();
    }
  },
  // a bar over each foe that has been hurt or is being watched, and under it the line that fills as its balance goes. G.marked() keeps each in its own place
  foeBars(s) {
    const M = G.mode === 'play' && !G.cut ? G.marked() : [];
    for (let i = 0; i < this.fb.length; i++) {
      const f = M[i],
        e = this.fb[i];
      let on = 0;
      if (f) {
        const q = G.headOf(f),
          v = m4pt(R.cam.VP, [q[0], q[1] + 0.48, q[2]]);
        if (v[3] > 0 && abs(v[0]) < 1.1) {
          on = 1;
          const at = `translate(${((v[0] * 0.5 + 0.5) * Stage.w - 38).toFixed(1)}px,${((0.5 - v[1] * 0.5) * Stage.h).toFixed(1)}px)`;
          if (e._at !== at) e.style.transform = e._at = at; // only when it has moved a tenth of a pixel
          const b = e.firstElementChild.children;
          s(b[1], f.hp / f.maxHp);
          s(b[0], f.ghost / f.maxHp);
          s(e.lastElementChild, f.open > 0 ? 1 : f.stance / f.stanceMax);
          const due = f.open > 0 || f.stanceMax - f.stance <= HC.H2.poise * G.player.mods.poise; // one heavy strike more will do it
          if (e._due !== due) e.lastElementChild.classList.toggle('due', (e._due = due));
        }
      }
      if (e._on !== on) e.classList.toggle('off', !(e._on = on));
    }
  },
};

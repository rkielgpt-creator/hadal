

const Opt = {
  def: {
    music: 0.8,
    effects: 1,
    voices: 1,
    mute: 0,
    loud: 1,
    subs: 1,
    subSize: 1,
    subBack: 0.7,
    autoTalk: 0,
    text: 1,
    q: 'auto',
    rate: 0,
    fps: 1,
    hold: 0,
    bright: 1,
    shake: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.2 : 1,
    flash: 1,
    wounds: 2,
    cam: 1,
    invertY: 0,
    invertX: 0,
    follow: 1,
    aim: 1,
    charge: 'hold',
    run: 'hold',
    hand: 'right',
    btn: 1,
    btnSee: 1,
    buzz: 1,
    ease: 0,
    help: 1,
    hints: 1,
    keys: {},
    met: 0,
    side: 0,
    risen: 0,
  },
  v: {},
  init() {
    const kept = Save.note('opt') || {};
    this.v = { ...this.def };
    for (const k in this.def) if (kept[k] !== undefined && typeof kept[k] === typeof this.def[k]) this.v[k] = kept[k];
    this.v.q = [0, 1, 2].includes(kept.q) ? kept.q : 'auto';
    if (![0, 1, 30, 60].includes(this.v.fps)) this.v.fps = 1;
    if (this.v.hold !== 1 && this.v.hold !== 2) this.v.hold = 0;

    if (kept.mute === undefined)
      try {
        if (localStorage.getItem('hadal.mute') === '1') this.v.mute = 1;
      } catch (e) {}
    this.keys();
  },
  get(k) {
    return this.v[k];
  },
  set(k, v) {
    this.v[k] = v;
    const o = {};
    for (const n in this.v) if (JSON.stringify(this.v[n]) !== JSON.stringify(this.def[n])) o[n] = this.v[n];
    Save.note('opt', o);
    this.apply(k);
    Bus.emit('opt', { k, v });
  },

  APPLY: {
    music: v => Snd.vol && Snd.vol('music', v),
    effects: v => Snd.vol && Snd.vol('effects', v),
    voices: v => Snd.vol && Snd.vol('voices', v),
    mute: v => Snd.muted !== !!v && Snd.mute(!!v),
    loud: v => {

      if (Snd.session) Snd.session(v ? 'playback' : 'ambient');
    },
    subs: v => { if (!v && UI.S?.el) UI.sub(null); },
    subSize: v => {
      document.documentElement.style.setProperty('--subs', v);
      if (UI.S?.el) UI.layoutCaption();
    },
    subBack: v => document.documentElement.style.setProperty('--subb', v),
    text: () => Stage.el && (Stage.fit(), UI.lay()),
    q: v => {
      if (!App.auto0 && App.auto0 !== 0) return;
      App.qmode = v;
      App.setPx(v === 'auto' ? App.auto0 : v);
    },
    rate: v => App.showRate(!!v),
    fps: v => App.setRate(v),
    hold: () => Governor.again(),
    bright: v => (R.exp0 = v),
    shake: v => (G.calm = v),
    wounds: v => typeof Wounds !== 'undefined' && Wounds.setLevel && Wounds.setLevel(['none', 'less', 'full'][v]),
    aim: v => (Input.auto = !!(Input.touch && v)),
    hand: () => UI.lay(),
    btn: () => UI.lay(),
    btnSee: v => document.documentElement.style.setProperty('--see', v),

    ease: () => Opt.lean(),
    help: () => Opt.lean(),
    keys: () => Opt.keys(),
  },
  apply(k) {
    const f = this.APPLY[k];
    if (f)
      try {
        f(this.v[k]);
      } catch (e) {
        console.error('[opt] ' + k, e.stack || e);
      }
  },

  lean() {
    if (this.leant) return;
    let raw = G.easy;
    this.leant = 1;
    Object.defineProperty(G, 'easy', {
      configurable: true,
      get: () => (Opt.v.help ? raw : 1) * [1, 0.66, 0.42][Opt.v.ease],
      set: v => (raw = sat(v / [1, 0.66, 0.42][Opt.v.ease])),
    });
  },

  soften() {
    const f = FX.flash;
    if (!f || f.soft) return;
    FX.flash = function (p, s, c, ...r) {
      const k = Opt.v.flash;
      return k ? f.call(this, p, s * (0.5 + k * 0.5), k === 1 ? c : vmul(c, k), ...r) : undefined;
    };
    FX.flash.soft = 1;
  },

  start() {
    this.soften();
    for (const k in this.APPLY) this.apply(k);
  },

  KEYS: {
    fore: ['KeyW', 'Walk forward'],
    back: ['KeyS', 'Walk back'],
    left: ['KeyA', 'Walk left'],
    right: ['KeyD', 'Walk right'],
    run: ['ShiftLeft', 'Run'],
    atk: ['KeyJ', 'Strike'],
    heavy: ['KeyK', 'Heavy strike'],
    roll: ['Space', 'Roll to dodge'],
    flare: ['KeyF', 'Raise the lantern to parry. Hold: cover it'],
    cast: ['KeyC', 'Throw the anchor'],
    heal: ['KeyR', 'Drink light to heal'],
    lock: ['Tab', 'Lock on to a foe'],
    use: ['KeyE', 'Use, read, rest'],
    chart: ['KeyM', 'Open the chart'],
    book: ['KeyB', 'Open the book'],
  },
  code: {},
  act: {},
  keys() {
    this.code = {};
    this.act = {};
    for (const a in this.KEYS) {
      const c = (this.v.keys && this.v.keys[a]) || this.KEYS[a][0];
      this.code[a] = c;
      this.act[c] = a;
    }
  },
  rebind(a, c) {
    const k = { ...this.v.keys },
      had = this.act[c],
      mine = this.code[a];
    if (had && had !== a) k[had] = mine;
    k[a] = c;
    for (const n in k) if (k[n] === this.KEYS[n][0]) delete k[n];
    this.set('keys', k);
  },

  cap: c =>
    ({
      Space: 'Space',
      ShiftLeft: 'Shift',
      ShiftRight: 'Right Shift',
      ControlLeft: 'Ctrl',
      AltLeft: 'Alt',
      ArrowUp: '\u2191',
      ArrowDown: '\u2193',
      ArrowLeft: '\u2190',
      ArrowRight: '\u2192',
      Enter: 'Enter',
      Backquote: '`',
    })[c] || c.replace(/^(Key|Digit|Numpad)/, ''),
};
Opt.init();

// ───────────────────────── settings: what each one is, and what it changes ─────────────────────────
// Opt.get('shake'), Opt.set('shake', .5). They belong to the device, not to a descent. Bus 'opt' {k, v} says when one changes.
const Opt = {
  def: {
    music: 0.8,
    effects: 1,
    voices: 1,
    mute: 0,
    loud: 1, // sound even when an iPhone is switched to silent
    subs: 1,
    subSize: 1,
    subBack: 0.7,
    autoTalk: 0,
    text: 1,
    q: 'auto',
    rate: 0,
    fps: 1, // pictures a second: 1 for 60 where they can be held and an even 40 or 30 where not, 60, 30 (cooler), or 0 for as many as the screen shows
    hold: 0, // what comes first where the device cannot keep up: 0 a little of both, 1 the smoothness, 2 the picture (sys/governor.js)
    bright: 1,
    shake: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.2 : 1,
    flash: 1,
    wounds: 2, // 2 full, 1 less, 0 none
    cam: 1,
    invertY: 0,
    invertX: 0,
    follow: 1, // the view turns with you as you walk
    aim: 1, // under a thumb: look at the nearest foe by yourself
    charge: 'hold',
    run: 'hold',
    hand: 'right', // the hand that strikes
    btn: 1,
    btnSee: 1,
    buzz: 1,
    ease: 0, // 0 as written, 1 gentler, 2 gentlest
    help: 1, // the sea lets go a little each time you drown
    hints: 1,
    keys: {},
    met: 0, // the first questions have been answered
    side: 0, // held sideways while the phone thinks it is upright
    risen: 0, // the opening has been seen to its end, and may be skipped
  },
  v: {},
  init() {
    const kept = Save.note('opt') || {};
    this.v = { ...this.def };
    for (const k in this.def) if (kept[k] !== undefined && typeof kept[k] === typeof this.def[k]) this.v[k] = kept[k];
    this.v.q = [0, 1, 2].includes(kept.q) ? kept.q : 'auto';
    if (![0, 1, 30, 60].includes(this.v.fps)) this.v.fps = 1;
    if (this.v.hold !== 1 && this.v.hold !== 2) this.v.hold = 0;
    // the very first release kept only one thing: whether the sound was off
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
  // each setting's way into the game; called for all of them once the game stands
  APPLY: {
    music: v => Snd.vol && Snd.vol('music', v),
    effects: v => Snd.vol && Snd.vol('effects', v),
    voices: v => Snd.vol && Snd.vol('voices', v),
    mute: v => Snd.muted !== !!v && Snd.mute(!!v),
    loud: v => {
      // through Snd, which chooses again when the first touch wakes the sound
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
    // G.easy is what a blow is multiplied by; the director makes it smaller each time you drown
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
  // how hard the sea leans. The director keeps writing G.easy; what is read back is that, times what was chosen here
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
  // softer flashes, or none, for everything that asks the effects for one
  soften() {
    const f = FX.flash;
    if (!f || f.soft) return;
    FX.flash = function (p, s, c, ...r) {
      const k = Opt.v.flash;
      return k ? f.call(this, p, s * (0.5 + k * 0.5), k === 1 ? c : vmul(c, k), ...r) : undefined;
    };
    FX.flash.soft = 1;
  },
  // once the game stands
  start() {
    this.soften();
    for (const k in this.APPLY) this.apply(k);
  },
  // ── keys: every action may be given another key; giving one away takes it from its old owner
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
  code: {}, // action -> key code
  act: {}, // key code -> action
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
  // what is printed on the key
  cap: c =>
    ({
      Space: 'Space',
      ShiftLeft: 'Shift',
      ShiftRight: 'Right Shift',
      ControlLeft: 'Ctrl',
      AltLeft: 'Alt',
      ArrowUp: '↑',
      ArrowDown: '↓',
      ArrowLeft: '←',
      ArrowRight: '→',
      Enter: 'Enter',
      Backquote: '`',
    })[c] || c.replace(/^(Key|Digit|Numpad)/, ''),
};
Opt.init();

// ───────────────────────── the Hollow Fathomer: the fourteen, and what one of them is ─────────────────────────
// hollow_body.js: what hangs on the hero's skeleton. hollow_moves.js: poses and blows. hollow_mind.js: eyes, hands, habits.
// Names and last pages are Quill's (HOLLOW_BOOK, src/story/text_hollows.js), under the same keys.
//
// helm prow bell hood neck · hull whole bare · pads reef lead · over kelp net · arm fluke stub maul pike · cape a name in CAPES
// skill: how readily each answer comes to him. moves: what he knows, and how much he likes it (0: only ever follows another blow)
const UPRIGHT = vnorm([-0.3, 0.95, 0]);
const HOL_BASE = {
  hp: 300,
  guard: 82,
  mass: 1.15,
  size: 1,
  speed: { walk: 1.65, run: 4.4, side: 1.5, back: 1.45, accel: 9, turn: 5.2 },
  ring: 2.7,
  stance: 'sound',
  greet: 'look',
  alone: ['watch', 'tap', 'drill'],
  grip2: -0.17,
  blade: [0.2, 1.3],
  lamp: 'hand',
};
const HOLLOWS = [
  {
    key: 'osmund', // manners
    name: 'Osmund Tarn',
    helm: 'bell',
    hull: 'whole',
    pads: 'lead',
    arm: 'maul',
    cape: 'black',
    size: 1.07,
    lamp: 'hip',
    stance: 'carry',
    grip2: -0.24,
    blade: [0.55, 1.02],
    hp: 430,
    guard: 124,
    mass: 1.5,
    speed: { walk: 1.35, run: 3.2, side: 1.05, back: 1.05, accel: 6, turn: 3.6 },
    temper: { bold: 0.5, patient: 0.8, cunning: 0.12, fear: 0.1, tempo: 0.92 },
    skill: { dodge: 0, hop: 0.12, parry: 0, thief: 0.3, thirst: 0.3 },
    moves: { rake: 1.2, pound: 1.1, heave: 0, haft: 1, drag: 0.4, turn: 1, latch: 0.2 },
    greet: 'salute',
    alone: ['watch', 'sounding', 'salute'],
    honour: 1,
  },
  {
    key: 'jory', // so good at this
    name: 'Jory Peake',
    helm: 'prow',
    hull: 'bare',
    arm: 'stub',
    cape: 'rust',
    size: 0.92,
    big: 1.14, // the helm does not fit
    stance: 'crouch',
    blade: [0.15, 0.62],
    hp: 270,
    guard: 76,
    mass: 0.85,
    speed: { walk: 1.9, run: 5.2, side: 1.9, back: 1.9, accel: 14, turn: 7 },
    temper: { bold: 0.3, patient: 0.35, cunning: 0.3, fear: 0.95, tempo: 1.12 },
    skill: { dodge: 0.5, hop: 0.6, parry: 0.05, thief: 0.4, thirst: 1, eye: 0.21 },
    moves: { jab: 1.2, jab2: 0, gut: 0.5, cast: 0.9, shove: 0.4, lunge: 0.5, turn: 0.8, bash: 0.5 },
    greet: 'startle',
    alone: ['drill', 'tap', 'drill'],
    flees: 1,
    sips: 4,
    habit: 'cornered',
  },
  {
    key: 'brannock', // cannot pass a thing with a ring on it
    name: 'Brannock Hoad',
    helm: 'bell',
    hull: 'whole',
    pads: 'reef',
    over: 'net',
    arm: 'fluke',
    size: 1.06,
    stance: 'tail',
    hp: 410,
    guard: 114,
    mass: 1.45,
    speed: { walk: 1.45, run: 3.8, side: 1.2, back: 1.2, accel: 7, turn: 4 },
    ring: 4.2,
    temper: { bold: 0.6, patient: 0.45, cunning: 0.3, fear: 0.2, tempo: 0.96 },
    skill: { dodge: 0.08, hop: 0.2, parry: 0.12, thief: 0.35, thirst: 0.4 },
    moves: { cast: 3, shove: 1.3, drop: 0.7, drag: 1, cut: 0.6, turn: 0.9, falls: 0, cross: 0, latch: 0.25 },
    greet: 'look',
    alone: ['tug', 'sounding', 'watch'],
  },
  {
    key: 'aldith', // everything gets the pole first
    name: 'Aldith Crane',
    helm: 'hood',
    hull: 'whole',
    arm: 'pike',
    cape: 'sail',
    size: 1.02,
    lamp: 'hip',
    stance: 'pole',
    grip2: 0.44,
    blade: [1.2, 1.84],
    hp: 340,
    guard: 93,
    mass: 1,
    speed: { walk: 1.6, run: 4.2, side: 1.7, back: 2.0, accel: 11, turn: 5.4 },
    ring: 3.6,
    temper: { bold: 0.35, patient: 0.7, cunning: 0.55, fear: 0.6, tempo: 1.04 },
    skill: { dodge: 0.25, hop: 0.7, parry: 0, thief: 0.3, thirst: 0.5 },
    moves: { poke: 1.6, poke2: 0, fend: 1.4, sweep: 0.9, haft: 0.7, turn: 0.6, drag: 0.2 },
    greet: 'look',
    alone: ['sounding', 'sounding', 'watch'],
  },
  {
    key: 'tobias', // wants to be in close
    name: 'Tobias Rudd',
    helm: 'hood',
    hull: 'bare',
    arm: 'stub',
    cape: 'kelp',
    size: 0.97,
    stance: 'crouch',
    blade: [0.15, 0.62],
    hp: 320,
    guard: 88,
    mass: 1,
    speed: { walk: 2.0, run: 5.0, side: 1.8, back: 1.3, accel: 13, turn: 7 },
    ring: 1.8,
    temper: { bold: 0.9, patient: 0.12, cunning: 0.4, fear: 0.2, tempo: 1.1 },
    skill: { dodge: 0.75, hop: 0.05, parry: 0.15, thief: 0.3, thirst: 0.3, eye: 0.21 },
    moves: { jab: 1.5, jab2: 0, gut: 1.1, shove: 0.8, turn: 1.2, low: 0, bash: 0.5, cross: 0 },
    greet: 'bare',
    alone: ['look', 'watch', 'drill'],
    into: 0.55, // rolls toward you
  },
  {
    key: 'nan', // putting a bit of light by
    name: 'Nan Tolliver',
    helm: 'hood',
    hull: 'whole',
    over: 'net',
    arm: 'stub',
    size: 0.95,
    stance: 'loose',
    blade: [0.15, 0.62],
    hp: 300,
    guard: 82,
    mass: 0.95,
    speed: { walk: 1.7, run: 4.9, side: 1.8, back: 1.8, accel: 12, turn: 6 },
    ring: 3.4,
    temper: { bold: 0.35, patient: 0.6, cunning: 0.85, fear: 0.6, tempo: 1.04 },
    skill: { dodge: 0.45, hop: 0.45, parry: 0.3, thief: 1, thirst: 1, eye: 0.19 },
    moves: { jab: 1, jab2: 0, bash: 1.2, latch: 1.2, shove: 0.5, feint: 0.6, turn: 0.8, lunge: 0.4, cut: 0 },
    greet: 'look',
    alone: ['tap', 'tap', 'watch'],
    flees: 1,
    hoards: 1, // once she has some she runs off with it
  },
  {
    key: 'ilse', // the other side
    name: 'Ilse Varrow',
    helm: 'prow',
    hull: 'bare',
    pads: 'lead',
    arm: 'fluke',
    cape: 'slate',
    size: 0.98,
    left: 1,
    hp: 340,
    guard: 93,
    mass: 1,
    speed: { walk: 1.8, run: 4.6, side: 1.9, back: 1.6, accel: 12, turn: 6 },
    temper: { bold: 0.65, patient: 0.4, cunning: 0.5, fear: 0.35, tempo: 1.16 },
    skill: { dodge: 0.5, hop: 0.3, parry: 0.3, thief: 0.35, thirst: 0.4 },
    moves: { cross: 1.4, cut: 1, lunge: 0.9, falls: 0, round: 0.8, reap: 0.8, turn: 1, spring: 0, bash: 0.6, low: 0 },
    greet: 'salute',
    alone: ['drill', 'drill', 'tap'],
  },
  {
    key: 'edric', // saving it
    name: 'Edric Lowe',
    helm: 'bell',
    hull: 'bare',
    arm: 'fluke',
    cape: 'rust',
    size: 1.01,
    stance: 'loose',
    hp: 330,
    guard: 93,
    mass: 1.05,
    speed: { walk: 1.55, run: 4.2, side: 1.6, back: 1.4, accel: 8, turn: 4.6 },
    temper: { bold: 0.6, patient: 0.4, cunning: 0.5, fear: 0.3, tempo: 0.98 },
    skill: { dodge: 0.3, hop: 0.3, parry: 0.1, thief: 0.5, thirst: 0.8 },
    moves: { cut: 1, cross: 0.4, lunge: 0.6, drop: 0.8, rip: 0, round: 0.9, drag: 0.8, bash: 1, shove: 0.8, turn: 0.9, falls: 0, reap: 0.6 },
    greet: 'look',
    alone: ['tap', 'watch', 'look'],
    sway: 1,
    odd: 1,
    swallow: 1, // there is one left
  },
  {
    key: 'maud', // a knot, a step
    name: 'Maud Pellow',
    helm: 'hood',
    hull: 'whole',
    arm: 'fluke',
    cape: 'white',
    size: 0.99,
    stance: 'candle',
    hp: 400,
    guard: 131,
    mass: 1.6,
    speed: { walk: 1.25, run: 1.25, side: 0.7, back: 0.4, accel: 5, turn: 3.4 },
    ring: 1.1,
    temper: { bold: 1, patient: 0.02, cunning: 0, fear: 0, tempo: 1 },
    skill: { dodge: 0, hop: 0, parry: 0.75, thief: 0.5, thirst: 0 },
    moves: { litany: 2, cut: 0.4, cross: 0, bash: 0.5, turn: 1 },
    greet: '',
    alone: ['pace'],
    treads: 1,
    even: 1, // always the same measure
    still: 1, // she has left out the breath
  },
  {
    key: 'hester', // cannot find where it goes back on
    name: 'Hester Slade',
    helm: 'neck',
    hull: 'bare',
    pads: 'reef',
    over: 'kelp',
    arm: 'stub',
    size: 1.02,
    lamp: '',
    stance: 'wide',
    blade: [0.15, 0.62],
    hp: 370,
    guard: 99,
    mass: 1.1,
    speed: { walk: 1.7, run: 4.6, side: 1.7, back: 1.5, accel: 10, turn: 5.5 },
    ring: 2.4,
    temper: { bold: 0.75, patient: 0.35, cunning: 0.4, fear: 0.2, tempo: 1.02 },
    skill: { dodge: 0.2, hop: 0.25, parry: 0, thief: 0, thirst: 0 },
    moves: { latch: 3, peck: 1.4, jab: 0.6, gut: 0.6, jab2: 0, shove: 0.7, turn: 0.7, drag: 0.5 },
    greet: 'bare',
    alone: ['grope', 'watch', 'grope'],
  },
  {
    key: 'wilmot', // does not like to get up
    name: 'Wilmot Ashe',
    helm: 'prow',
    hull: 'whole',
    pads: 'reef',
    over: 'kelp',
    arm: 'fluke',
    size: 1.03,
    hp: 390,
    guard: 107,
    mass: 1.35,
    speed: { walk: 1.4, run: 3.8, side: 1.2, back: 1.3, accel: 7, turn: 4.2 },
    temper: { bold: 0.4, patient: 0.75, cunning: 1, fear: 0.3, tempo: 0.98 },
    skill: { dodge: 0.12, hop: 0.3, parry: 0.4, thief: 0.85, thirst: 0.6 },
    moves: { feint: 2, cut: 0.7, cross: 0.2, lunge: 0.7, drop: 0.9, rip: 0, shove: 0.8, latch: 0.5, turn: 0.9, falls: 0, bash: 0.5 },
    greet: 'rise',
    alone: ['kneel'],
    sits: 1,
  },
  {
    key: 'last', // the way you do it
    name: '',
    helm: 'prow',
    hull: 'whole',
    pads: 'reef',
    over: 'kelp',
    arm: 'fluke',
    cape: 'oxblood',
    hp: 390,
    guard: 102,
    temper: { bold: 0.6, patient: 0.45, cunning: 0.55, fear: 0.35, tempo: 1.06 },
    skill: { dodge: 0.55, hop: 0.25, parry: 0.4, thief: 0.5, thirst: 0.6, eye: 0.21 },
    moves: {
      cut: 1,
      cross: 0.4,
      lunge: 1,
      drop: 0.7,
      hook: 0,
      round: 0.6,
      rip: 0,
      falls: 0,
      low: 0,
      spring: 0,
      leap: 0.6,
      drag: 0.8,
      shove: 0.7,
      cast: 0.8,
      turn: 1,
      reap: 0.5,
    },
    greet: 'mirror',
    alone: ['tap', 'kneel', 'watch'],
    habit: 'mirror',
  },
  {
    key: 'rafe', // nothing to use against him
    name: 'Rafe Ellery',
    helm: 'prow',
    hull: 'whole',
    pads: 'lead',
    arm: 'fluke',
    cape: 'blue',
    size: 1.04,
    tied: 1,
    hp: 430,
    guard: 114,
    mass: 1.2,
    temper: { bold: 0.65, patient: 0.6, cunning: 0.55, fear: 0.1, tempo: 1.08 },
    skill: { dodge: 0.55, hop: 0.35, parry: 0.4, thief: 0.4, thirst: 0.6, eye: 0.2 },
    moves: {
      cut: 1.1,
      cross: 0.4,
      lunge: 1,
      drop: 0.8,
      hook: 0,
      round: 0.7,
      rip: 0,
      falls: 0,
      low: 0,
      spring: 0,
      leap: 0.6,
      drag: 0.7,
      shove: 0.7,
      cast: 0.6,
      turn: 1,
      bash: 0.4,
      reap: 0.4,
    },
    greet: 'salute',
    alone: ['watch', 'look', 'watch'],
  },
  {
    key: 'perrin', // three pulls, and wait. The Bight only
    name: 'Kit Sennen',
    helm: 'prow',
    hull: 'bare',
    arm: 'fluke',
    cape: 'slate',
    size: 1,
    hp: 360,
    guard: 98,
    temper: { bold: 0.55, patient: 0.6, cunning: 0.2, fear: 0.3, tempo: 1 },
    skill: { dodge: 0.3, hop: 0.2, parry: 0.15, thief: 0.4, thirst: 0.4 },
    moves: { cut: 1.2, cross: 0, lunge: 0.5, turn: 0.8 },
    greet: 'look',
    alone: ['tug', 'tug', 'watch'],
    habit: 'threes',
  },
];
const Hollows = {
  met: {},
  laid: {},
  of(k) {
    return HOLLOWS.find(h => h.key === k);
  },
  book(k) {
    return (typeof HOLLOW_BOOK !== 'undefined' && HOLLOW_BOOK[k]) || {};
  },
  // who stands here: the one asked for, or the next in the book who is neither laid to rest nor already about, and may be met yet
  choose(o) {
    const K = o.who && this.of(o.who);
    if (K) return K;
    const cut = typeof Story !== 'undefined' && Story.flag && Story.flag('cut'),
      about = G.foes.filter(f => f.K && !f.gone).map(f => f.K.key),
      free = HOLLOWS.filter(h => {
        const at = this.book(h.key).at;
        return at !== 'bight' && (at !== 'late' || cut) && !about.includes(h.key);
      }),
      left = free.filter(h => !this.laid[h.key]).sort((a, b) => (this.book(a.key).n || 0) - (this.book(b.key).n || 0)),
      L = left.length ? left.slice(0, 2) : free;
    return L[floor(abs(o.seed === undefined ? random() * 97 : o.seed)) % L.length] || HOLLOWS[0];
  },
  save() {
    return { met: this.met, laid: this.laid, ways: Mimic.n, total: Mimic.total };
  },
  load(o) {
    this.met = o.met || {};
    this.laid = o.laid || {};
    Mimic.n = o.ways || {};
    Mimic.total = o.total || 0;
  },
};
Save.part('hollow', { save: () => Hollows.save(), load: o => Hollows.load(o), fresh: () => Hollows.load({}) });

const HOL_REST = {}; // clips fitted to each way of standing, made once
class Hollow extends Walker {
  // without the arm that carries what he fights with, he has his mouth, his weight and his other hand
  onLose(part, h) {
    super.onLose(part, h);
    if (part.id !== (this.K.left ? 'armL' : 'armR')) return;
    const M = {};
    for (const k in this.moves) {
      const m = this.moves[k];
      M[k] = m && m.hit && !/^(latch|lash|heave|haft)$/.test(k) ? Object.assign(Object.create(Object.getPrototypeOf(m)), m, { uses: part.id }) : m;
    }
    this.moves = M;
  }
  constructor(assets, row, o) {
    const K = { ...HOL_BASE, ...Hollows.choose(o) },
      s = K.size,
      rest = assets.holBones,
      guard = Hollow.pose(K.stance),
      two = !!HOL_STANCE[K.stance].x1;
    super({ ...assets, holSized: rest.map(b => [b[0] * s, b[1] * s, b[2] * s, b[3]]) }, row, {
      kind: 'hollow',
      mesh: 'hol_core',
      bones: 'holSized',
      stance: guard,
      ease: Hollow.pose('ease'),
      moves: Hollow.moves(K),
      hp: K.hp,
      stanceMax: K.guard,
      stagger: 3,
      flinch: 24,
      topple: 150,
      mass: K.mass,
      r: 0.36,
      heft: K.mass > 1.3 ? 1 : 0,
      gripR: [-0.632 * s, 0.995 * s, 0.03 * s],
      gripL: [0.632 * s, 0.995 * s, 0.03 * s],
      held: true,
      getUp: { low: 6, free: { x1: [0] } },
      left: K.left,
      loose: true,
      bulk: { size: s, trunk: 0.21, thigh: 0.165, head: K.helm === 'neck' ? 0.1 : 0.15 },
      speed: K.speed,
      blade: K.blade.map(v => v * s),
      gait: { stride: 1, sway: 0.25, ...(K.gait || {}) },
      life: K.still ? 0 : 1,
      maxRun: 4,
      blood: [0.25, 0.5, 0.5],
      trail: { life: 0.2, c: [0.75, 0.95, 0.95], c2: [0.1, 0.22, 0.24] },
      ...o,
    });
    this.K = K;
    this.two = two;
    this.name = Hollows.book(K.key).name || K.name || 'Hollow Fathomer';
    this.k = s;
    this.rest0 = rest;
    this.mind = new HollowMind(this, { temper: K.temper, near: 1.2, ring: K.ring, eyes: { range: 14, wide: 1.4 }, react: 0.24 }, K);
    if (K.habit) this.mind.K = { ...K, habit: HABITS[K.habit] };
    if (K.left) {
      // the lamp hand does the work: it must be as quick as the other was
      for (const [a, b] of [
        ['rh', 'lh'],
        ['sw', 'la'],
      ])
        for (let i = 0; i < GROUPS[a].k; i++) {
          const x = GROUPS[a].o + i,
            y = GROUPS[b].o + i;
          for (const q of [this.lag.w, this.lag.z]) {
            const t = q[x];
            q[x] = q[y];
            q[y] = t;
          }
        }
    }
    if (K.pads === 'lead') this.rig.shoulder = [-0.25, 1.74, 0]; // over the lead
    Object.assign(
      this.rig,
      {
        maul: { long: 1.03 * s, butt: 0.45 * s, wide: 0.22 * s, guard: [0.88 * s, 0.29 * s, 0.07 * s] },
        pike: { butt: 0.72 * s, guard: [1.45 * s, 0.12 * s] },
        fluke: { guard: [0.32 * s, 0.2 * s] },
        stub: { guard: [0.2 * s, 0.19 * s] },
      }[K.arm],
    );
    this.dress(assets, row);
    this.lit = 0; // light he has taken, 1 .. 0
    this.glowK = 0;
    this.swallow = K.swallow ? 1 : 0;
    this.both = two ? 1 : 0;
    this.bladeQ = Q();
    if (K.sits) this.clip = HOL_ACTS.kneel || null;
  }
  static pose(n) {
    return (HOL_REST[n] = HOL_REST[n] || mkPose(n === 'ease' ? HOL_EASE : HOL_STANCE[n]));
  }
  // a clip that begins or ends on guard is made to begin and end on *his* guard
  static fit(c, n) {
    const key = c.name + '|' + n;
    if (HOL_REST[key]) return HOL_REST[key];
    const to = this.pose(n),
      from = c.base,
      near = (a, b) => abs(a - b) < 0.02,
      m = Object.assign(Object.create(Clip.prototype), c, { base: to });
    m.tr = c.tr.map(({ c: i, T, Y, M }) => {
      const y = Y.slice(),
        k = y.length - 1;
      if (near(y[0], from[i])) y[0] = to[i];
      if (near(y[k], from[i])) y[k] = to[i];
      return { c: i, T, Y: y, M };
    });
    return (HOL_REST[key] = m);
  }
  static moves(K) {
    const L = {};
    for (const n in K.moves) {
      const c = HOL_MOVES[n];
      if (!c) continue;
      const m = Object.assign(Object.create(Clip.prototype), this.fit(c, K.stance));
      if (!K.moves[n]) delete m.use;
      else if (m.use) m.use = { ...m.use, w: (m.use.w || 1) * K.moves[n] };
      else m.use = { near: 0.3, far: 2.2, w: K.moves[n], cost: 18, cool: 6 };
      if (!K.moves[n]) m.use = undefined;
      L[n] = m;
    }
    const act = n => HOL_ACTS[n] && this.fit(HOL_ACTS[n], K.stance);
    L.open = act('open');
    const g = act(K.greet);
    if (g) L.notice = g;
    return L;
  }
  // ───── what he is made of
  dress(A, row) {
    const K = this.K,
      g = this.rig,
      s = this.k,
      skin = (n, p) => ({ mesh: A['hol_' + n], skin: 1, row, em: 0, rim: 0.1, ...p });
    g.upload = r => this.upload(r);
    this.act = skin('core');
    this.aMaw = skin('maw', { rim: 0.15 });
    this.aHelm = skin(K.helm);
    this.aHull = skin(K.hull);
    this.acts = [this.act, this.aMaw, this.aHelm, this.aHull];
    for (const n of [K.pads, K.over]) if (n) this.acts.push(skin(n));
    this.sword = { mesh: A['hol_' + K.arm], m: m4(), em: 0, ds: 0.6, rim: 0.2 };
    this.acts.push(this.sword);
    this.lamp = K.lamp ? { mesh: A.hol_lamp, m: m4(), em: 0, rim: 0.12 } : null;
    this.hang = new Pendant(0.29 * s, 0.17 * s, 0.075 * s);
    if (this.lamp) this.acts.push(this.lamp);
    this.chain = new HollowChain(A, row);
    if (this.chain.act.mesh) this.acts.push(this.chain.act);
    const H = [0.066 * s, 1.69 * s, 0.128 * s];
    this.mouth = new HollowMaw(
      g,
      {
        bell: { hinge: H, door: 2.6, home: -0.07, out: 0.125 },
        hood: { door: 1.1, home: -0.06, out: 0.11 },
        neck: { long: 1, home: 0, out: 0.03 },
        prow: {},
      }[K.helm],
    );
    const D = (i, par, l, p) => new Dangle(i, par, i, l, p);
    this.loose = [D(HB.BOOK, 1, 0.12, { k: 5 }), D(HB.LEAD, 1, 0.16)];
    if (K.over) for (const i of [HB.KB, HB.KL, HB.KR]) this.loose.push(D(i, 3, 0.3, { k: 22, d: 4, m: 0.5 }));
    if (K.over === 'net') for (let i = 0; i < 5; i++) this.loose.push(D(HB.CK + i, 3, 0.34, { up: 1, k: 1.2, d: 2.6, m: 1.1 }));
    this.line = new Tail(g, 1, g.b[HB.LN], HB.LN, 5, 0.6 * s, { r: 0.012, grav: -9, drag: 1.6, stir: 0.004 });
    this.cape = K.cape ? this.sew(CAPES[K.cape]) : null;
    this.cloths = this.cape ? [this.cape] : [];
  }
  sew(c) {
    const g = this.rig,
      s = this.k,
      n = 13,
      at = [0, 0, 0],
      tail = [0, 0, 0],
      on = clothOn(g, [
        [3, [0, 1.4 * s, 0.0], 2, [0, 1.16 * s, 0.0], 0.19 * s],
        [1, [0, 1.02 * s, 0], 1, [0, 0.9 * s, 0], 0.21 * s],
        [14, 15, 0.125 * s],
        [18, 19, 0.125 * s],
        [15, 16, 0.085 * s],
        [19, 20, 0.085 * s],
        [3, [0.1 * s, 1.47 * s, -0.02 * s], 3, [-0.1 * s, 1.47 * s, -0.02 * s], 0.13 * s],
        // the line at his belt hangs under it: as thick here as half the way from one thread to the next, or it finds its way between two
        [HB.LN + 1, HB.LN + 3, 0.06 * s],
        [HB.LN + 3, HB.LN + 4, 0.06 * s],
      ]),
      // wool falls in more folds than oilskin and sailcloth do, and no two of them wear theirs alike
      own = HOLLOWS.indexOf(this.K),
      hung = gathered({
        cols: Array.from({ length: n }, (_, i) => i / (n - 1)),
        rows: 13,
        wide: [c.w, c.w + c.fl],
        span: [0.464, 0.3 + 0.4 * (c.w + c.fl)],
        folds: pleats(n, c.kind ? 2.4 : 3.4, own + 1),
        drop: u => c.h * (1 + 0.06 * sin(own * 2.1) * (u - 0.5)),
      }),
      cape = new HeroCloth({
        nx: n,
        ny: 13,
        w: c.w * s,
        flare: c.fl * s,
        h: c.h * s,
        cut: (i, j) => vmul(hung[j][i], s),
        stiffY: 0.22,
        pin: (i, j, o) => {
          const x = hung[0][i][0],
            z = hung[0][i][2],
            u = x / 0.232;
          return g.attachTo(o, 3, vmulTo(at, vset(at, -x, 1.485 - 0.035 * u * u, -0.16 + 0.08 * u * u - max(z, -0.01)), s));
        },
        colliders: () => {
          const l = on();
          l[8][1] = vlerpTo(tail, g.P[HB.LN + 3], g.P[HB.LN + 4], 1.8);
          return l;
        },
        layer: c.kind === 1 ? 31 : c.kind === 2 ? 5 : 25, // oilskin, canvas, wool
        cl: [1.4, 2.3, 0, 0],
        it: 4,
      });
    cape.anchor = () => [g.P[3][0], g.P[3][1], g.P[3][2], g.yaw];
    cape.inh = 0.55;
    cape.bk = 0.22;
    if (!window.NOART) Object.assign(cape, HollowArt.take(this.K.key, c));
    return cape;
  }
  dispose() {
    if (this.cape && this.cape.art) HollowArt.drop(this.K.key);
    this.cape = null;
    super.dispose();
  }
  reset() {
    super.reset();
    this.lit = this.glowK = 0;
    this.swallow = this.K.swallow ? 1 : 0;
    this.heap = this.thrown = null;
    this.frenzy = 0;
    this.broken = 0;
    this.chain.hide();
    if (this.lamp) this.lamp.hide = false;
  }
  upload(row) {
    const g = this.rig,
      s = this.k,
      b = this.rest0,
      m = this.mouth.size * (this.heap && this.K.helm !== 'neck' ? max(0.001, 1 - this.heap.t * 6) : 1),
      hd = this.K.big || 1;
    for (let i = 0; i < 22; i++) setBoneK(row, i, g.R[i], g.P[i], b[i], i === 5 ? s * hd : s);
    for (let i = 22; i < HB.N; i++) setBoneK(row, i, g.R[i], g.P[i], b[i], i >= HB.MW2 && i <= HB.TNG ? s * m : i <= HB.MW1 ? s * hd : s);
  }
  // ───── the hand that holds the anchor
  hilt() {
    return this.rig.swordP;
  }
  point() {
    return this.rig.swordD || dirY(this.yaw);
  }
  along(u) {
    return vmad(this.hilt(), this.point(), u);
  }
  lampHand() {
    return this.rig.lampP;
  }
  weapon(m, i) {
    const k = this.k,
      g = this.rig;
    if (m.fake) return null;
    if (m.body) return [g.P[this.K.left ? 11 : 7], g.P[3], 0.34 * k];
    if (m.lamp) return this.lamp && this.flame ? [this.lampHand(), this.flame, 0.15] : [g.P[8], g.P[9], 0.12];
    if (m.mouth) return [this.mouth.at(), vmad(this.mouth.at(), this.mouth.dir(), 0.12), 0.24];
    if (m.butt) return [this.hilt(), this.along(-0.42 * k), 0.14];
    return [this.along(-0.05), this.along(this.blade[1]), this.K.arm === 'maul' ? 0.24 : m.low ? 0.16 : 0.1];
  }
  touch(m, i) {
    const r = super.touch(m, i);
    if (!this.la) this.la = []; // a parry puts him into another clip in the middle of this one
    return r;
  }
  // ───── answers that are not blows
  room(a, r) {
    const x = this.pos[0] + sin(a) * r,
      z = this.pos[2] + cos(a) * r,
      [cx, cz] = World.collide(x, z, this.r, this.zMin || -1e4, this.zMax || 1e4);
    return hyp(cx - x, cz - z) < 0.2 && abs(World.height(x, z) - this.pos[1]) < 0.7;
  }
  canCatch() {
    return !!this.lamp && !this.broken && this.lit < 0.3 && !(G.time < this.wetT);
  }
  canParry() {
    return !!this.lamp && !this.broken;
  }
  gesture(n) {
    const c = n === 'hop' ? HOL_ACTS.back : HOL_ACTS[n];
    if (!c) return;
    if (G.token === this) G.token = null;
    this.struck = true;
    this.doing = n;
    this.set('act');
    this.play(n === 'hop' ? c : Hollow.fit(c, this.K.stance), n === 'parry' || n === 'catch' ? 24 : n === 'hop' ? 18 : 12);
    const cost = { hop: 12, parry: 12, catch: 6 }[n];
    if (cost) this.mind.breath = max(0, this.mind.breath - cost);
    if (n === 'hop') Snd.play('roll', { p: this.pos, v: 0.6, r: 0.9 });
    if (n === 'parry') Snd.play('hollowLantern', { p: this.pos, r: 1.2 });
  }
  // through: he means to come out of it fighting
  tumble(a, through) {
    const c = HOL_ACTS.roll;
    if (!c) return;
    if (G.token === this) G.token = null;
    this.struck = true;
    this.doing = 'roll';
    this.rollYaw = a;
    this.through = through;
    this.set('act');
    this.play(c, 18);
    this.mind.breath = max(0, this.mind.breath - 21);
    this.mind.dodged = G.time;
    Snd.play('roll', { p: this.pos, v: 0.9, r: 0.88 });
  }
  other(dt, S) {
    if (S !== 'act') return super.other(dt, S);
    const c = this.clip,
      n = this.doing,
      t = this.ct,
      p = G.player,
      w = this.want,
      m = this.mind;
    if (!c) return this.ready(9);
    if (n === 'roll') {
      const out = c.cancel || 0.54;
      if (t < out - 0.04) {
        w.yaw = this.yaw = dampA(this.yaw, this.rollYaw, 24, dt);
      } else {
        w.yaw = yawOf(this.pos, p.pos);
        w.turn = 1.6;
      }
      this.at(0.2, 'thud', () => {
        FX.splashOrDust(this.pos, 0.55);
        Snd.play('armor', { p: this.pos, v: 0.5, r: 1 });
      });
      if (t > out && !this.ev.next) {
        this.ev.next = 1;
        const k = this.moves,
          near = this.dist() < 2.4;
        if (near && (this.through || random() < 0.35 * m.te.bold + 0.15) && m.breath > 15) {
          const x = [k.low && 'low', k.gut && 'gut', k.jab && 'jab', k.cross && 'cross'].filter(Boolean);
          if (x.length) return this.perform(this.through && k.gut ? pick(['gut', 'jab']) : x[0]);
        }
      }
    } else if (n === 'hop') {
      w.yaw = yawOf(this.pos, p.pos);
      w.turn = 1;
      if (t > (c.cancel || 0.34) && !this.ev.next) {
        this.ev.next = 1;
        if (random() < 0.45 * m.te.bold + 0.1 && m.breath > 20) {
          const x = this.moves.spring ? 'spring' : this.moves.lunge ? 'lunge' : this.moves.poke ? 'poke' : '';
          if (x && this.dist() < 3.8) return this.perform(x);
        }
      }
    } else if (n === 'parry' || n === 'catch') {
      w.yaw = yawOf(this.pos, p.pos);
      w.turn = 1.1;
      if (n === 'catch') this.at(0.16, 'take', () => this.take());
    } else if (n === 'drink') {
      w.yaw = yawOf(this.pos, p.pos);
      w.turn = 0.3;
      if (this.swallow && this.lit < 0.5) this.at(0.3, 'own', () => this.light(0.8));
      this.at(0.5, 'gulp', () => Snd.play(this.lit > 0.2 ? 'drink' : 'hollowLantern', { p: this.pos, r: 0.8 }));
      this.at(c.sip, 'sip', () => {
        if (this.lit > 0.2) {
          this.healT = this.maxHp * 0.26;
          this.swallow = 0;
          this.lit = 0.12;
          FX.embers(this.mouth.at(), 20, 1.2);
        }
      });
    } else if (n === 'knock') {
      c.knocks.forEach((k, i) => {
        if (i < (this.knocks || 3)) this.at(k, 'k' + i, () => this.tapFloor());
      });
      if (this.knocks < 3 && t > c.knocks[this.knocks - 1] + 0.12) return this.ready(12); // he has stopped waiting
      w.yaw = yawOf(this.pos, p.pos);
      w.turn = 0.7;
    } else {
      w.yaw = yawOf(this.pos, p.pos);
      w.turn = 0.6;
    }
    if (t >= c.dur) {
      if (n === 'knock') m.cool = 0;
      this.ready(9);
    }
  }
  tapFloor() {
    const p = this.along(this.blade[1]);
    p[1] = World.height(p[0], p[2]) + 0.03;
    Snd.play('hollowKnock', { p });
    FX.sparks(p, 5, [0, 1, 0], [2, 1.2, 0.5], 2.5);
    FX.splashOrDust(p, 0.25);
  }
  // ───── light: how he comes by it, and how he loses it
  light(k) {
    this.lit = max(this.lit, k);
    Bus.emit('hollow', { who: this.K.key, phase: 'lit', foe: this });
  }
  take() {
    const p = G.player,
      f = p.body.flame;
    if (!f || this.dist() > 5 || !(p.state === 'flare' || (p.flareK || 0) > 0.6)) return;
    this.light(1);
    p.lampK = 0.15;
    p.flareK = 0;
    p.heat = 0;
    this.stream(f, () => this.flame || this.core(), 44, 0.5);
    Snd.play('hollowTake', { p: this.pos });
    FX.flash(this.flame || this.core(), 1.6, [2.4, 1.2, 0.4], 0.5);
    G.shake(0.2);
  }
  // light let off in front of an open mouth goes where you would expect
  pop(p, r) {
    const m = this.clip;
    if (this.dead || this.dormant || this.state !== 'attack' || !m || !m.mouth || dist2(p, this.pos) > r + 0.8) return;
    this.light(1);
    this.stream(p, () => this.mouth.at(), 40, 0.4);
    G.player.lampK = 0.2;
    Snd.play('hollowTake', { p: this.pos });
  }
  // sparks that go from one place to another, wherever it is by then
  stream(a, to, n, T) {
    for (let i = 0; i < n; i++)
      G.after((i / n) * T, () => {
        const b = to(),
          q = vadd(a, [rnd(-0.06, 0.06), rnd(-0.06, 0.06), rnd(-0.06, 0.06)]),
          l = rnd(0.2, 0.34);
        FX.add({ p: q, v: vadd(vmul(vsub(b, q), 1 / l), [0, rnd(0.6), 0]), t: 0, s: rnd(0.012, 0.034), c: [2.8, 1.3, 0.36], l });
      });
  }
  // the lantern struck while there is light in it
  burst(h) {
    const p = this.flame || this.core();
    this.lit = 0;
    this.broken = 1;
    FX.flash(p, 3.2, [3.2, 1.6, 0.6], 0.45);
    FX.dome(p, 3.2, [2, 0.95, 0.3], 0.5);
    FX.embers(p, 46, 4);
    if (Debris.throwChips) Debris.throwChips(p, h ? h.dir : [0, 1, 0], 'glass', 12);
    Snd.play('hollowGlass', { p });
    Snd.play('parry', { p, v: 0.6 });
    const q = G.player;
    q.heat = max(q.heat || 0, 7);
    q.healT = (q.healT || 0) + 14;
    this.stream(p, () => q.body.flame || q.pos, 26, 0.4);
    G.slowmo(0.4, 0.4);
    this.breakOpen(3.4);
  }
  // something heavy flies at him: he throws himself aside, or puts the lantern in its way, each after his own habit
  evade(side) {
    const S = this.mind.S,
      r = random() * 1.3;
    if (this.mind.breath < 20) return false;
    if (r < S.dodge) this.tumble(atan2(side[0], side[2]));
    else if (r < S.dodge + S.parry && this.canParry()) this.gesture('parry');
    else if (r < S.dodge + S.parry + S.hop * 0.6) this.slip(side);
    else return false;
    return true;
  }
  // the lantern is up, and what is thrown at him that way breaks on it
  wards(dir) {
    const win = this.clip && this.clip.win;
    return this.state === 'act' && this.doing === 'parry' && !!win && this.ct > win[0] - 0.05 && this.ct < win[1] + 0.2 && dir[0] * sin(this.yaw) + dir[2] * cos(this.yaw) < -0.3;
  }
  // Water over him puts the lantern out. What he had in it is gone, and until it has dried he cannot take any
  onSoak(what, k) {
    if (what !== 'water' || k < 0.35 || !this.lamp || this.broken || this.dead) return;
    this.wetT = G.time + 16;
    const had = this.lit > 0.05 || this.swallow;
    this.lit = this.swallow = 0;
    if (!had) return;
    const p = this.flame || this.core();
    Snd.play('sizzle', { p, v: 0.9, r: 1.1 });
    for (let i = 0; i < 6 * FX.q; i++) Soak.steam(vadd(p, [fxr(-0.08, 0.08), fxr(0, 0.12), fxr(-0.08, 0.08)]), 0.7);
    Bus.emit('hollow', { who: this.K.key, phase: 'out', foe: this });
  }
  // your blade on his lantern
  turned(h) {
    const p = G.player,
      f = this.flame || this.core(),
      hot = this.lit > 0.2;
    this.ev.met = 1;
    FX.sparks(h.p, hot ? 40 : 18, vmul(h.dir, -1), hot ? [3.4, 1.8, 0.6] : [2, 2.2, 2.2], hot ? 9 : 5);
    if (hot) {
      FX.flash(f, 2.6, [3, 1.5, 0.5], 0.35);
      FX.dome(f, 3, [2, 0.9, 0.3], 0.5);
      this.lit = max(0, this.lit - 0.4);
    }
    Snd.play(hot ? 'parry' : 'hitMetal', { p: this.pos, r: hot ? 0.8 : 0.9 });
    G.hitstop(0.09);
    p.inv = 0;
    p.takeHit({ dmg: hot ? 6 : 0.01, kind: hot ? 'heavy' : 'light', foe: this, parry: false, from: this.pos });
    this.mind.tell('landed');
    // and he comes in behind it
    const n = ['lunge', 'gut', 'cross', 'poke', 'cut'].find(k => this.moves[k]);
    if (n && (hot || random() < 0.5))
      G.after(0.16, () => this.state === 'act' && !this.dead && this.perform(n, { wind: (this.moves[n].slow || 1) * 0.8, hold: 0 }));
    return 'metal';
  }
  // ───── being struck
  ghostly() {
    const c = this.clip;
    return (
      this.state === 'act' &&
      (this.doing === 'roll' || this.doing === 'hop') &&
      c &&
      c.iframe &&
      this.ct >= c.iframe[0] &&
      this.ct <= c.iframe[1] - 0.05
    );
  }
  caps() {
    if (this.ghostly() || this.heap) return [];
    const L = super.caps();
    if (this.K.helm === 'neck') L.push([this.rig.P[HB.EEL + 1], this.mouth.at(), 0.12, 'neck']);
    if (this.lamp && this.flame && this.lit > 0.2) L.push([this.flame, vadd(this.flame, [0, 0.02, 0]), 0.17, 'lamp']);
    return L;
  }
  hurt(d, poise, h) {
    if (this.ghostly() || this.heap) return 'none';
    if (this.state === 'spit' && !(poise > 0)) return 'flesh'; // the blade that is already in him: its harm comes through onBurn
    const n = this.state === 'act' ? this.doing : '',
      win = this.clip && this.clip.win,
      front = abs(wrapA(yawOf(this.pos, G.player.pos) - this.yaw)) < 1.5;
    if (n === 'parry' && !this.ev.met && front && win && this.ct > win[0] && this.ct < win[1] && !h.heavy && !h.hook) return this.turned(h);
    if (this.lit > 0.2 && (h.part === 'lamp' || n === 'drink' || n === 'catch')) {
      this.hp -= d * 0.6;
      if (this.hp > 0) {
        this.hitT = 0.5;
        this.burst(h);
        return 'metal';
      }
    }
    if (this.thrown) poise *= 1.6; // nothing in his hands
    this.courtesy = 0;
    const r = super.hurt(d, poise, h);
    if (n && this.state === 'act' && !this.dead && n !== 'roll' && poise >= 20) this.reel(h, poise / 22);
    return r === 'flesh' ? 'metal' : r;
  }
  bleed(h) {
    FX.sparks(h.p, h.heavy ? 16 : 8, vmul(h.dir, -1), [2.6, 1.7, 0.9], 5);
    FX.ichor(h.p, h.dir, h.heavy ? 20 : 11, this.blood);
    if (this.lit > 0.2) FX.embers(h.p, 8, 1.6);
  }
  parried(p) {
    this.lit = 0;
    this.dropAnchor();
    super.parried(p);
  }
  breakOpen(t) {
    this.dropAnchor();
    super.breakOpen(t);
  }
  onRiposte(p) {
    this.dropAnchor();
    super.onRiposte(p);
  }
  voice(what, m, o) {
    const p = { p: this.pos, r: (1.06 - (this.k - 1) * 2.2) * rnd(0.96, 1.04), ...o };
    if (what === 'wind') Snd.play('hollowWind', p);
    else if (what === 'attack') {
      if (m.swing === false) p.top = max(0, this.until(m.hit[0][0]) - 0.05); // no blade in it that would be told by itself
      if (Creature.heavy(m)) Snd.play('hollowHeavy', { ...p, v: 0.85 });
      else if (random() < 0.6) Snd.play('hollowAtk', { ...p, v: 0.7 });
    } else {
      const s = { notice: 'hollowNotice', hurt: 'hollowHurt', open: 'hollowStagger', stab: 'hollowHurt', die: 'hollowDie' }[what];
      if (s) Snd.play(s, p);
    }
  }
  step(i, f, k) {
    super.step(i, f, k);
    Snd.play('hollowStep', { p: f.p, v: 0.3 * k, r: 1.1 - 0.2 * (this.K.mass - 1) });
  }
  // ───── noticing. From far off he is shut and could be you
  rouse(sudden) {
    if (this.roused) return;
    const K = this.K;
    if (!Hollows.met[K.key]) Hollows.met[K.key] = 1;
    Bus.emit('hollow', { who: K.key, phase: 'met', foe: this });
    if (K.greet === 'mirror') {
      // whatever you are doing with your hands, he does it back
      const w = G.player.state;
      this.moves.notice = Hollow.fit(HOL_ACTS[w === 'flare' ? 'catch' : 'salute'], K.stance);
    }
    if (!K.greet) sudden = true; // she does not stop for you
    this.noticeT = 1.2;
    super.rouse(sudden);
    if (K.greet === 'startle') this.mind.fright = 0.8;
  }
  // ───── alone
  calm(dt) {
    const w = this.want,
      K = this.K;
    w.turn = 0.35;
    if (this.clip) {
      const c = this.clip;
      w.x = w.z = 0;
      const E = c.taps || c.tugs || c.drops;
      if (E)
        E.forEach((t, i) =>
          this.at(t, 'e' + i, () => {
            if (c.taps) Snd.play('lampTap', { p: this.lampHand(), v: 0.5, r: 0.7 });
            else if (c.tugs) {
              Snd.play('lineTug', { p: this.pos, v: 0.7, r: 0.85 });
              if (i === 0) Bus.emit('hollow', { who: K.key, phase: 'tug', foe: this });
            } else Snd.play('hollowLead', { p: this.pos });
          }),
        );
      if (this.ct >= c.dur && !c.loop) {
        this.clip = null;
        this.blend.switch(6);
        this.idleT = rnd(1, 3.5);
      }
      return;
    }
    if (K.sits) {
      if (HOL_ACTS.kneel) this.play(HOL_ACTS.kneel, 6);
      return;
    }
    if (K.treads) {
      // up and down her piece of rope
      const a = this.home.yaw + (this.beat ? PI : 0),
        far = (this.pos[0] - this.home.x) * sin(a) + (this.pos[2] - this.home.z) * cos(a);
      if (far > 2.6 || this.stuck > 0.5) {
        this.beat = !this.beat;
        this.stuck = 0;
      }
      w.yaw = a;
      w.turn = 0.5;
      w.x = sin(a) * 0.75;
      w.z = cos(a) * 0.75;
      return;
    }
    this.idleT = (this.idleT === undefined ? rnd(0.5, 2) : this.idleT) - dt;
    if (this.stuck > 0.38) this.idleGo = null; // something is in the way
    const g = this.idleGo;
    if (g && dist2(g, this.pos) > 0.4) {
      const a = yawOf(this.pos, g);
      w.yaw = a;
      w.x = sin(a) * 0.95;
      w.z = cos(a) * 0.95;
      return;
    }
    w.x = w.z = 0;
    if (g) {
      this.idleGo = null;
      this.idleT = rnd(0.6, 2);
    }
    if (this.idleT > 0) return;
    if (random() < 0.45) {
      this.idleGo = [this.home.x + rnd(-2.4, 2.4), 0, this.home.z + rnd(-2.4, 2.4)];
      this.idleT = 6;
      return;
    }
    const n = pick(K.alone.filter(a => a !== this.wasAt || K.alone.length < 2)),
      c = HOL_ACTS[n];
    this.wasAt = n;
    if (c) this.play(c, 5);
    Snd.play('hollowIdle', { p: this.pos, v: 0.6 });
  }
  // ───── the anchor, thrown
  clock(dt) {
    super.clock(dt);
    const A = this.thrown,
      c = this.clip;
    if (c && c.heavy && c.hit && this.state === 'attack')
      this.at(c.hit[0][0] - 0.1, 'heave', () => Snd.play('hollowHeavy', { p: this.pos, r: rnd(0.94, 1.04) }));
    if (A && c && c.thrown && this.ct > 2.05) this.ct = 2.05; // he goes on hauling until it is back in his hand
  }
  attack(dt) {
    const c = this.clip,
      n = this.move;
    super.attack(dt);
    if (this.clip !== c || this.state !== 'attack') return;
    if (c.thrown) this.at(c.thrown, 'throw', () => this.throwAnchor());
    if (c.slam)
      this.at(c.slam, 'slam', () => {
        const p = this.along(this.blade[1] * 0.92);
        Impact.land([p[0], World.height(p[0], p[2]), p[2]], this.K.arm === 'maul' ? 2.4 : 1.4);
        FX.sparks([p[0], World.height(p[0], p[2]) + 0.04, p[2]], 18, [0, 1, 0], [3, 1.6, 0.5], 6);
        if (this.lit > 0.2) FX.embers(p, 24, 3);
      });
    if (c.scrape && this.ct > c.scrape[0] && this.ct < c.scrape[1]) {
      const p = this.along(this.blade[1]),
        y = World.height(p[0], p[2]);
      if (p[1] < y + 0.16) {
        p[1] = y + 0.02;
        if (random() < dt * 46) FX.sparks(p, 3, [-sin(this.yaw), 0.5, -cos(this.yaw)], [2.8, 1.5, 0.5], 3.4);
        if (random() < dt * 9) FX.splashOrDust(p, 0.3);
        Snd.run(this, 'scrape', p, 0.9);
      }
    }
    if (c.mouth) this.at(0.1, 'hum', () => Snd.play('hollowLatch', { p: this.pos }));
    void n;
  }
  throwAnchor() {
    const p = G.player,
      a = this.hilt(),
      to = vadd(p.rig.P[3], [0, -0.12, 0]),
      d = vnorm(vsub(to, a));
    this.thrown = { p: vmad(a, d, 0.4), d, run: 0, how: 'fly', t: 0, roll: 0 };
    Snd.play('castThrow', { p: this.pos });
    G.shake(0.1);
  }
  dropAnchor() {
    if (!this.thrown) return;
    this.thrown = null;
    this.chain.hide();
  }
  flyAnchor(dt) {
    const A = this.thrown,
      p = G.player,
      h = this.hilt(),
      was = A.p.slice();
    A.t += dt;
    // the chain runs out after it; and he hauls it home along the floor
    if (A.how === 'fly') Snd.run(this, 'chainRun', this.pos, 0.9);
    else if (A.how === 'bite') Snd.run(this, 'chainRun', this.pos, 0.6, 0.9);
    else if (A.how === 'back') {
      Snd.run(this, 'chainRun', this.pos, 0.4 + A.v * 0.035, 0.7 + A.v * 0.025);
      if (!A.done && vdist(A.p, h) > 1.6) Snd.run(A, 'scrape', A.p, 0.35 + A.v * 0.035, 0.8 + A.v * 0.02);
    }
    if (A.how === 'fly') {
      A.p = vmad(A.p, A.d, 19 * dt);
      A.run += 19 * dt;
      A.roll += 15 * dt;
      const tip = vmad(A.p, A.d, 0.9),
        g = World.height(tip[0], tip[2]),
        [cx, cz] = World.collide(tip[0], tip[2], 0.08, -1e4, 1e4),
        hit = G.sweep(vmad(was, A.d, 0.2), vmad(was, A.d, 1.1), vmad(A.p, A.d, 0.2), vmad(A.p, A.d, 1.1), p.caps(), 0.16);
      if (hit) {
        const r = p.takeHit({ dmg: 15 * (1 + 0.25 * this.glowK), kind: 'heavy', foe: this, parry: true, from: this.pos });
        if (r === 'parry') return;
        if (r === 'hit') {
          A.how = 'bite';
          A.t = 0;
          A.off = vsub(A.p, p.pos);
          this.mind.tell('landed');
          Snd.play('castBite', { p: A.p });
          Snd.play('haul', { p: this.pos });
          return;
        }
      }
      if (tip[1] < g + 0.03 || A.run > 8.6 || hyp(cx - tip[0], cz - tip[2]) > 0.06) {
        A.how = 'lie';
        A.t = 0;
        FX.sparks([tip[0], g + 0.05, tip[2]], 14, vmul(A.d, -1), [3, 1.6, 0.6], 5);
        FX.splashOrDust(tip, 0.5);
        Snd.play('castMiss', { p: tip });
      }
    } else if (A.how === 'bite') {
      // you are coming with it
      const y = yawOf(p.pos, this.pos),
        d = dist2(p.pos, this.pos) - this.r - p.r,
        go = min(max(0, d - 0.75), 11 * dt * smooth(0, 0.12, A.t));
      if (go > 0 && !p.dead && p.state !== 'ripo') {
        const [x, z] = World.collide(p.pos[0] + sin(y) * go, p.pos[2] + cos(y) * go, p.r, G.zMin, G.zMax);
        p.pos[0] = x;
        p.pos[2] = z;
      }
      A.p = vadd(p.pos, A.off);
      if (A.t > 0.55 || d < 0.8) {
        A.how = 'back';
        A.t = 0;
        A.v = 13;
        A.done = 1;
      }
    } else if (A.how === 'lie') {
      const g = World.height(A.p[0], A.p[2]) + 0.09;
      A.p[1] = damp(A.p[1], g, 16, dt);
      if (A.t > 0.34) {
        A.how = 'back';
        A.v = 2.5;
      }
    }
    if (A.how === 'back') {
      A.v = min(A.v + 16 * dt, 15);
      const L = vdist(A.p, h),
        d = vnorm(vsub(h, A.p));
      A.p = vmad(A.p, d, min(L, A.v * dt));
      const g = World.height(A.p[0], A.p[2]) + 0.09;
      if (!A.done && L > 1.6) A.p[1] = max(g, damp(A.p[1], g, 14, dt)); // along the floor, until the last of it
      A.p[1] = max(A.p[1], g);
      A.roll += 6 * dt;
      if (!A.done && random() < dt * 24) FX.sparks(A.p, 2, vmul(d, -1), [2.6, 1.4, 0.5], 2.5);
      // mind your heels
      if (!A.done && A.t > 0.45 && !A.heel) {
        const q = G.sweep(was, vmad(was, d, 0.6), A.p, vmad(A.p, d, 0.6), [[vadd(p.pos, [0, 0.05, 0]), vadd(p.pos, [0, 0.5, 0]), 0.24]], 0.16);
        if (q) {
          A.heel = 1;
          p.takeHit({ dmg: 12, kind: 'heavy', foe: this, parry: false, from: A.p });
        }
      }
      if (L < 0.35) {
        this.thrown = null;
        this.chain.hide();
        Snd.play('catch', { p: this.pos });
        if (A.done && this.state === 'attack' && !p.dead) {
          const n = ['shove', 'cut', 'drop', 'jab', 'gut'].find(k => this.moves[k]);
          if (n && this.dist() < 1.7) this.perform(n);
        }
        return;
      }
    }
    // it points away from the hand that holds its chain
    const out = vnorm(vsub(A.p, h));
    A.q = qmul(qlookZ(A.how === 'fly' ? A.d : out, [0, 1, 0]), qaxis(0, 0, 1, A.roll));
    this.sword.m = m4trs(A.p, A.q, this.k);
    this.chain.lay(h, vadd(A.p, qrot(A.q, [0, 0, -0.34 * this.k])), A.how === 'fly' ? 0.5 : A.how === 'lie' ? 1 : 0.12, this.pos[1], G.time);
  }
  // ───── each frame
  update(dt) {
    if (!this.dormant) this.mind.eyes(dt);
    if (this.healT > 0 && !this.dead) {
      const d = min(this.healT, this.maxHp * 0.4 * dt);
      this.healT -= d;
      this.hp = min(this.maxHp, this.hp + d);
    }
    this.lit = max(0, this.lit - dt / 14);
    super.update(dt);
    for (const a of this.acts) {
      if (a === this.chain.act) continue;
      a.hide = this.act.hide;
      a.dis = this.act.dis;
      if (a !== this.act) a.flash = this.act.flash;
    }
    if (this.dormant) this.chain.act.hide = true;
    if (this.cape) {
      this.cape.dis = this.act.dis || null;
      this.cape.hide = this.act.hide || this.disv > 0.97;
    }
  }
  standing(B, dt) {
    const G_ = GROUPS,
      t = this.sway.t;
    if (this.K.sway) {
      // the floor is where he left it, but he is not
      const k = this.mood * 0.8 + 0.2,
        a = sin(t * 1.13) + 0.6 * sin(t * 0.61 + 2);
      B[G_.hip.o] += 0.045 * a * k;
      B[G_.ch.o + 2] += 0.13 * a * k;
      B[G_.ch.o] += 0.08 * sin(t * 0.83) * k;
      B[G_.hd.o + 2] -= 0.16 * a * k;
      B[G_.rh.o] += 0.03 * a * k;
    }
    if (this.K.helm === 'neck') B[G_.ch.o] += 0.05 * sin(t * 1.4);
    if (this.courtesy) {
      // he lowers it until you are ready
      this.courtK = damp(this.courtK || 0, 1, 4, dt);
      if ((this.courtT = (this.courtT || 0) + dt) > 0.5 && !this.mind.honours()) this.courtesy = this.courtT = 0;
    } else this.courtK = damp(this.courtK || 0, 0, 5, dt);
    if (this.courtK > 0.01) for (let i = 0; i < NCH; i++) B[i] = lerp(B[i], this.ease[i], this.courtK * 0.8);
  }
  over(P, dt) {
    const G_ = GROUPS,
      m = this.clip,
      K = this.K,
      one =
        (m && (m.one || m.lamp || m.mouth || m.body || m.win || m.sip || m.taps || m.tugs)) || (!this.roused && this.two) || this.state === 'open',
      want = one ? 0 : sat(P[G_.x1.o]);
    const g = this.rig,
      t = this.ct,
      q = m && m.prop;
    this.both = damp(this.both, want, 15, dt);
    g.two = this.both < 0.01 ? 0 : this.both; // the left hand closes on the grip
    // leaning on it: as high as it is long. A pole is stood on its foot
    g.prop = q ? smooth(q[0], q[1], t) * (1 - smooth(q[2], q[3], t)) : 0;
    if (g.prop && K.arm === 'pike') P[G_.sw.o + 1] = lerp(P[G_.sw.o + 1], 1.5, g.prop);
    g.bob = q && m.bob ? this.whirl(m.bob, t) : 0;
    g.dig = m && m.slam ? 0.16 : m && m.hit ? 0.05 : 0.015;
    // on his shoulder it lies across the lead, its arms upright, or one of them is in his neck; and his hands move together under it
    g.flat = !m && K.stance === 'carry' && P[G_.sw.o + 1] > 0.3 ? UPRIGHT : null;
    g.grip2 = lerp(K.grip2, -0.19, g.onSh) * this.k;
    g.breath = this.life * this.sway.b * (0.4 + 0.6 * this.sway.deep);
    if (K.left) this.mirror(P);
  }
  whirl(L, t) {
    if (t <= L[0][0]) return L[0][1];
    for (let i = 0; i + 1 < L.length; i++) if (t < L[i + 1][0]) return lerp(L[i][1], L[i + 1][1], (t - L[i][0]) / (L[i + 1][0] - L[i][0]));
    return L[L.length - 1][1];
  }
  // everything the other way about
  mirror(P) {
    const G_ = GROUPS,
      sw = (a, b, k) => {
        for (let i = 0; i < k; i++) {
          const t = P[G_[a].o + i];
          P[G_[a].o + i] = P[G_[b].o + i];
          P[G_[b].o + i] = t;
        }
      };
    for (const k of ['rh', 'lh', 'lf', 'rf', 'hip']) P[G_[k].o] *= -1;
    for (const k of ['sw', 'la', 'lfR', 'rfR']) P[G_[k].o] *= -1;
    for (const k of ['hipR', 'ch', 'hd']) {
      P[G_[k].o + 1] *= -1;
      P[G_[k].o + 2] *= -1;
    }
    sw('rh', 'lh', 3);
    sw('sw', 'la', 2);
    sw('lf', 'rf', 3);
    sw('lfR', 'rfR', 2);
    sw('re', 'le', 1);
  }
  pose(dt) {
    if (this.heap) {
      this.dt = dt;
      this.heap.step(dt);
      this.rest22(this.P, dt);
      return;
    }
    const y = this.yaw;
    if (this.state === 'attack' && this.clip && this.clip.whirl) this.yaw += this.whirl(this.clip.whirl, this.ct) * D2R;
    super.pose(dt);
    this.yaw = y;
  }
  extras(P, dt) {
    const g = this.rig,
      gy = this.pos[1],
      S = this.state,
      M = this.mouth,
      m = this.clip;
    // how open he is
    let o = {
      calm: 0,
      wary: 0.14,
      notice: smooth(0.15, 0.6, this.st),
      fight: 0.55,
      attack: 0.62,
      hit: 0.9,
      open: 0.8,
      spit: 1,
      act: 0.7,
      hauled: 0.9,
    }[S];
    if (o === undefined) o = 0;
    if (S === 'act' && this.doing !== 'roll' && this.doing !== 'hop') o = 1;
    if (S === 'fight') o += 0.14 * sin(this.sway.t * 0.9) + 0.2 * this.sway.b * this.sway.deep;
    if (m && m.mouth) o = 1;
    if (this.dead) o = this.deadT < 0.5 ? 0.9 : 0;
    if (this.K.helm === 'neck') o = this.dead ? 0.1 : max(o, 0.3);
    M.open = damp(M.open, o, this.dead ? 3 : o > M.open ? 9 : 5, dt);
    M.reach =
      m && m.mouth && S === 'attack'
        ? (this.K.helm === 'neck' ? 0.55 : 0.2) *
          smooth(m.hit[0][0] - 0.06, m.hit[0][0] + 0.06, this.ct) *
          (1 - smooth(m.hit[0][1], m.hit[0][1] + 0.25, this.ct))
        : 0;
    M.up = this.K.helm === 'neck' && m && m.mouth && this.ct < m.hit[0][0] ? smooth(0, 0.6, this.ct) : 0;
    const p = G.player;
    M.aim =
      S === 'act' && (this.doing === 'drink' || this.doing === 'catch')
        ? this.flame
        : this.roused && !this.dead
          ? m && m.mouth
            ? p.rig.P[4]
            : p.body.flame || p.rig.P[3]
          : null;
    M.limp = this.heap ? smooth(0, 0.5, this.heap.t) : 0;
    M.pose(dt);
    if (this.K.big) for (const i of [22, 23]) g.P[i] = vadd(g.P[5], vmul(vsub(g.P[i], g.P[5]), this.K.big));
    for (const d of this.loose) d.step(g, g.b[d.i], this.k, dt);
    this.line.step(dt, G.time, gy);
    this.blade_(dt);
    if (this.lamp) this.swingLamp(dt, gy);
    else this.flame = M.at().slice();
    if (this.cape) {
      if (!this.sewn) {
        this.sewn = 1;
        this.cape.reset();
      }
      this.tuck();
      this.cape.step(dt, G.time, gy);
      if (this.inEye !== false) this.cape.upload();
    }
  }
  // a cape thrown forward over the shoulder in a hard move is drawn back again
  tuck() {
    const c = this.cape,
      g = this.rig,
      k = (c.nx * (c.ny - 3) + (c.nx >> 1)) * 3,
      P = g.P[3],
      s = sin(g.yaw),
      o = cos(g.yaw),
      z = s * (c.p[k] - P[0]) + o * (c.p[k + 2] - P[2]),
      w = z > -0.12 ? 7 * smooth(-0.12, 0.15, z) + 0.5 : 0.5;
    c.wind = c.wind || [0, 0, 0];
    c.wind[0] = -s * w;
    c.wind[2] = -o * w;
  }
  // where the anchor is, and which way its edge lies
  blade_(dt) {
    const g = this.rig;
    if (this.heap) {
      // it stands where he put it
      return;
    }
    if (this.thrown) {
      this.flyAnchor(dt);
      if (this.thrown) return;
    }
    const c = this.clip;
    if (this.state === 'attack' && c && c.thrown && this.ct > 0.3 && this.ct < c.thrown) {
      // whirled on a length of chain
      const h = this.hilt(),
        d = this.point(),
        o = 0.62 * smooth(0.3, 0.6, this.ct),
        a = vmad(h, d, o);
      this.sword.m = m4trs(a, qlookZ(d, [0, 1, 0]), this.k);
      if (o > 0.35) this.chain.lay(h, vmad(a, d, -0.34 * this.k), 0.2, this.pos[1], G.time);
      this.at(0.36, 'whirl', () => Snd.play('castWhirl', { p: this.pos }));
      return;
    }
    if (!this.chain.act.hide) this.chain.hide();
    this.sword.m = m4trs(g.swordP, g.swordQ, this.k);
  }
  swingLamp(dt, gy) {
    const g = this.rig,
      s = this.k,
      c = this.clip,
      hand = this.lampHand(),
      // one who needs both hands for his weapon hangs it on his belt, far enough back to be out of the way of his knee
      hip = this.two ? sat(this.both * 1.6) : 0,
      h = hip > 0 ? vlerp(hand, g.attach(1, vmul([this.K.left ? -0.245 : 0.245, 1.05, -0.1], s)), hip) : hand;
    if (this.heap && !this.lampDown) this.lampDown = [h[0], h[1], h[2]];
    if (this.lampDown) return;
    const d = this.hang.step(h, dt, gy + 0.04, g.bulk, this.state === 'attack' && c && c.lamp ? 1 : 0);
    this.lamp.m = m4trs(h, qmul(qfromTo([0, 1, 0], vmul(d, -1)), qaxis(0, 1, 0, g.yaw + 0.4)), s);
    this.flame = vmad(h, d, 0.178 * s);
  }
  look() {
    if (this.dead) return null;
    if (this.state === 'act' && (this.doing === 'drink' || this.doing === 'catch')) return this.flame || null;
    return super.look();
  }
  // taken light shows in every seam, and there is nobody inside
  glow(dt) {
    const k = (this.glowK = damp(this.glowK, this.lit > 0.02 ? 0.35 + 0.65 * this.lit : 0, 5, dt)),
      f = 1 + 0.12 * n1(G.time * 7.1 + this.seed) + 0.06 * n1(G.time * 17),
      b = this.burnV;
    this.flick = f;
    this.act.em = 9 * k * f + b * 10;
    this.aHelm.em = 0.35 + 15 * k * f + b * 16;
    this.aHull.em = 17 * k * f + b * 22;
    this.aMaw.em = 0.7 + 6 * k * f + b * 9 + (this.open > 0 ? 2 : 0);
    this.sword.em = 9 * k * f + (this.state === 'attack' && this.clip && this.clip.heavy ? 1.2 * smooth(0.1, this.peak, this.ct) : 0);
    if (this.lamp) this.lamp.em = 26 * k * f;
    if (k > 0.03 && this.flame) FX.glows.push({ p: this.flame, s: 0.34, c: vmul([0.62, 0.28, 0.08], k * f) });
    this.trail.c = k > 0.15 ? [2.4, 1.25, 0.42] : [0.75, 0.95, 0.95];
    this.trail.c2 = k > 0.15 ? [0.6, 0.17, 0.03] : [0.1, 0.22, 0.24];
    this.might = 1 + 0.25 * k;
    if (k > 0.2 && random() < dt * 9) FX.embers(this.along(rnd(0.2, this.blade[1])), 1, 0.4);
  }
  lights(L) {
    const k = this.glowK * (1 - (this.disv || 0));
    if (k > 0.04 && this.flame) L.push({ p: this.flame, c: vmul([2.5, 1.18, 0.4], k * (this.flick || 1)), r: 7, v: 0.9 });
  }
  onLanded(m) {
    if (m.steals) {
      // it did not want you; it wanted that
      const p = G.player,
        f = p.body.flame;
      if (f) this.stream(f, () => this.mouth.at(), 34, 0.5);
      this.light(1);
      p.lampK = 0.1;
      if (p.flask > 0) {
        p.flask--;
        this.stole = (this.stole || 0) + 1;
      }
      Snd.play('hollowTake', { p: this.pos });
      this.healT = this.maxHp * 0.08;
    }
  }
  // ───── the end of it. He shuts his helm, kneels as you knelt, puts the lantern down; and then there is no one there
  die(h) {
    if (this.dead) return;
    this.dropAnchor();
    this.lit = min(this.lit, 0.4);
    this.moves.die = null;
    Creature.prototype.die.call(this, h);
    this.clip = null;
    this.play(HOL_ACTS.lay, 9);
    if (this.fall) this.fall.on = false;
    Hollows.laid[this.K.key] = 1;
    G.after(2.2, () => Bus.emit('hollow', { who: this.K.key, phase: 'laid', foe: this }));
  }
  dying(dt) {
    this.deadT += dt;
    const t = this.deadT,
      c = this.clip;
    if (c) this.ct = min(c.dur, t);
    this.lit = max(0, this.lit - dt * 0.4);
    this.at(0.72, 'knee', () => {
      Impact.land(this.pos, 0.9);
      Snd.play('hollowKneel', { p: this.pos });
    });
    this.at(1.9, 'shut', () => Snd.play('hollowShut', { p: this.pos }));
    if (t > 3.0 && !this.heap) {
      this.heap = new HollowHeap(this.rig, this.k, (x, z) => World.height(x, z));
      Snd.play('hollowEmpty', { p: this.pos });
      // the last of his light goes to yours
      const p = this.rig.attach(3, [0, 1.4 * this.k, 0]);
      const back = (this.stole || 0) + this.swallow; // and what he took, or was saving
      this.stream(p, () => (G.player.body && G.player.body.flame) || p, 30 + back * 24, 0.9);
      if (back)
        G.after(0.9, () => {
          const q = G.player;
          if (q.dead) return;
          q.flask = min(q.maxFlask, q.flask + back);
          Snd.play('lampTap', { v: 0.7, r: 1.1 });
        });
    }
    this.disv = smooth(7, 9.6, t);
    if (this.disv > 0.02 && this.disv < 0.95 && random() < dt * 50) FX.dissolve(vadd(this.rig.P[3], [0, 0.1, 0]), 0.5, 2);
    if (this.disv >= 1) this.gone = true;
  }
}
Bestiary.add('hollow', {
  name: 'Hollow Fathomer',
  cls: Hollow,
  packs: ['foe_hollow'],
  cost: 4,
  regions: { parish: 0.5, kelp: 0.5, vents: 0.5, ossuary: 0.5, unsounded: 1.2 },
  tags: ['elite', 'duel'],
  nacre: 180,
});
Wounds.body('hollow', { blood: { is: 'sea', col: [0.05, 0.12, 0.17], c2: [0.5, 0.75, 0.9, 0.3], glow: 0.15 }, inside: { is: 'hollow', own: [0.5, 0.9, 1.25, 0.7], beat: [0.75, 1.7, 0.018] },
  tough: 0.8,
  // there is no one in it: what comes off is suit, and he is every piece of it
  parts: [
    { id: 'armR', bone: 11, hp: 90 },
    { id: 'armL', bone: 7, hp: 75 },
    { id: 'legL', bone: 15, hp: 100 },
    { id: 'legR', bone: 19, hp: 100 },
    { id: 'head', mesh: 1, bone: 5, only: 'dead' },
    { id: 'visor', mesh: 2, at: [0, 1.69, 0.14], dry: true, near: 0.2, hp: 24 },
    { id: 'plate', mesh: 4, at: [0, 1.3, 0.2], dry: true, near: 0.22, hp: 30 },
    { id: 'padL', mesh: 4, at: [0.25, 1.48, -0.01], dry: true, near: 0.2, hp: 22 },
    { id: 'padR', mesh: 4, at: [-0.25, 1.48, -0.01], dry: true, near: 0.2, hp: 22 },
    { id: 'tasset', at: [0.18, 0.94, 0], dry: true, near: 0.24, hp: 26 },
  ],
  cleave: true,
});

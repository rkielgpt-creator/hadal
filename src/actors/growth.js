// ───────────────────────── growth: what the deep adds to the Fathomer ─────────────────────────
// Four measures raised with nacre, and up to three sinkers tied to the line, each bending one rule.
// Everything ends up in one flat table of numbers, Growth.m, which the fight code reads. Other seats may add sinkers with Sinkers.add.
const MODS = {
  // multipliers, 1 when nothing is changed
  hp: 1, // life
  dmg: 1, // every blow
  light: 1, // the light chain
  heavy: 1, // heavy blows, slams
  run: 1, // blows out of a run and from height
  ripo: 1, // finishing a staggered foe
  poise: 1, // how hard blows are on a foe's stance
  stam: 1, // what things cost. lower is better
  regen: 1, // how fast the breath comes back
  heal: 1, // what a drink of light gives
  roll: 1, // how far a roll goes
  speed: 1, // on foot
  hurt: 1, // damage taken
  lamp: 1, // reach and strength of the lantern
  flare: 1, // reach of the flare
  cast: 1, // reach of the thrown anchor
  haul: 1, // what it does to them to have the anchor torn out again, and how hard they fly off the chain
  nacre: 1, // what foes leave
  fall: 1, // gravity on him
  slip: 1, // a counter struck out of a last-instant roll
  rally: 1, // life won back by striking
  // sums, 0 when nothing is changed
  iframe: 0, // seconds added to the safe part of a roll
  parry: 0, // seconds added to the flare's window
  grace: 0, // seconds added to the last instant of a roll
  flask: 0, // drinks
  armour: 0, // 1: light blows do not break his attacks; 2: nothing light breaks anything
  turns: 0, // more turns of the whirled anchor
  shock: 0, // metres added to the ring of a slam
};
const Sinkers = Registry('sinker');
const Growth = {
  // The keys are older than the names, and are in everybody's saves. does: one line on the narrowest phone, so 32 letters at most
  stats: {
    breath: { name: 'Life', does: 'How much harm you can take', max: 20 },
    line: { name: 'Stamina', does: 'How long you can fight and run', max: 20 },
    weight: { name: 'Strength', does: 'How hard you hit', max: 20 },
    wick: { name: 'Lantern', does: 'A longer light, stronger drinks', max: 20 },
  },
  lv: { breath: 0, line: 0, weight: 0, wick: 0 },
  nacre: 0,
  worn: [null, null, null],
  own: [],
  slots: 3,
  gifts: [], // what the Toll has given, for as long as it rings
  toll: null, // and what it takes
  m: { ...MODS },
  st: {}, // small memories sinkers keep between events; emptied at a rest
  total() {
    const l = this.lv;
    return l.breath + l.line + l.weight + l.wick;
  },
  cost(stat) {
    if (stat && this.lv[stat] >= this.stats[stat].max) return Infinity;
    const n = this.total();
    return round((80 + 28 * n + 1.6 * n * n) / 5) * 5;
  },
  can(stat) {
    return this.nacre >= this.cost(stat);
  },
  raise(stat) {
    const c = this.cost(stat);
    if (!(this.nacre >= c)) return false;
    this.nacre -= c;
    this.lv[stat]++;
    this.tally();
    Bus.emit('growth', { stat, lv: this.lv[stat] });
    return true;
  },
  earn(n) {
    n = round(n * this.m.nacre);
    this.nacre += n;
    if (n) Bus.emit('nacre', { n, all: this.nacre });
    return n;
  },
  // what a measure would do at level n, for the screens
  tell(stat, n = this.lv[stat]) {
    const c = growCurve(n);
    return stat === 'breath'
      ? { life: round(100 * (1 + 0.095 * c)) }
      : stat === 'line'
        ? { breaths: round(100 * (1 + 0.05 * c)) }
        : stat === 'weight'
          ? { force: round(100 * (1 + 0.062 * c)) }
          : { light: round(100 * (1 + 0.035 * c)), drinks: 3 + [4, 9, 15].filter(x => n >= x).length };
  },
  give(id) {
    if (!Sinkers.get(id) || this.own.includes(id)) return false;
    this.own.push(id);
    Bus.emit('pickup', { item: id, kind: 'sinker' });
    return true;
  },
  tie(id, slot) {
    if (id && !this.own.includes(id)) return false;
    const was = this.worn.indexOf(id);
    if (id && was >= 0) this.worn[was] = null;
    this.worn[slot] = id || null;
    this.tally();
    return true;
  },
  tally() {
    const m = { ...MODS },
      l = this.lv,
      add = (k, v) => {
        if (MODS[k] === undefined) return;
        if (MODS[k] === 1) m[k] *= v;
        else m[k] += v;
      };
    add('hp', 1 + 0.095 * growCurve(l.breath));
    add('stam', 1 / (1 + 0.05 * growCurve(l.line)));
    add('regen', 1 + 0.018 * growCurve(l.line));
    add('dmg', 1 + 0.062 * growCurve(l.weight));
    add('poise', 1 + 0.035 * growCurve(l.weight));
    add('heal', 1 + 0.03 * growCurve(l.wick));
    add('lamp', 1 + 0.035 * growCurve(l.wick));
    add('flare', 1 + 0.02 * growCurve(l.wick));
    add('flask', [4, 9, 15].filter(x => l.wick >= x).length);
    for (const id of this.worn) {
      const s = id && Sinkers.defs[id];
      if (s && s.mods) for (const k in s.mods) add(k, s.mods[k]);
    }
    for (const g of this.gifts) for (const k in g.mods) add(k, g.mods[k]);
    for (const k in this.toll) add(k, this.toll[k]);
    this.m = m;
    return m;
  },
  // sinkers may answer to: hit kill hurt parry riposte dodge slip heal cast bite hauled slam rest dying frame
  fire(ev, d = {}) {
    for (const id of this.worn) {
      const s = id && Sinkers.defs[id];
      if (s && s.on && s.on[ev])
        try {
          s.on[ev](d, G.player, this.st);
        } catch (e) {
          console.error('[sinker ' + id + ']', e);
        }
    }
    return d;
  },
  save() {
    return { lv: { ...this.lv }, nacre: this.nacre, own: this.own.slice(), worn: this.worn.slice() };
  },
  load(o) {
    this.fresh();
    for (const k in this.lv) this.lv[k] = clamp((o.lv && o.lv[k]) | 0, 0, this.stats[k].max);
    this.nacre = max(0, o.nacre | 0);
    this.own = (o.own || []).filter(x => typeof x === 'string');
    this.worn = [0, 1, 2].map(i => (o.worn && this.own.includes(o.worn[i]) ? o.worn[i] : null));
    this.tally();
  },
  fresh() {
    this.lv = { breath: 0, line: 0, weight: 0, wick: 0 };
    this.nacre = 0;
    this.own = [];
    this.worn = [null, null, null];
    this.st = {};
    this.tally();
  },
  link() {
    if (this.linked) return;
    this.linked = true;
    if (typeof Save !== 'undefined' && Save.part) Save.part('hero', { save: () => this.save(), load: o => this.load(o), fresh: () => this.fresh() });
    Bus.on('kill', d => {
      const f = d && d.foe;
      if (!f || f.paid) return;
      f.paid = 1;
      const b = Bestiary.defs[f.kindName], n = this.earn(f.nacre !== undefined ? f.nacre : b && b.nacre !== undefined ? b.nacre : 25);
      if (n) Finds.pearls(f.core ? f.core() : f.pos, n, 0.35);
      this.fire('kill', d);
    });
    Bus.on('rest', () => {
      this.st = {};
      this.fire('rest');
    });
  },
};
// full value for ten levels, half after that
const growCurve = n => (n <= 10 ? n : 10 + (n - 10) * 0.5);
// ───────── the relics. Plain things, somebody's
Sinkers.add('shoe', {
  name: "A Child's Shoe",
  text: 'Filled with lead. Somebody wanted to be sure.',
  rule: 'Small blows do not break your swing. Your roll is shorter.',
  mods: { armour: 1, roll: 0.78 },
});
Sinkers.add('tallow', {
  name: 'Tallow Cup',
  text: 'Pressed into a lead to bring up a taste of the bottom. This one brought up hair.',
  rule: 'Every third foe you finish gives back a drink of light.',
  on: {
    riposte(d, p, st) {
      if ((st.tallow = (st.tallow || 0) + 1) % 3 === 0 && p.flask < p.maxFlask) p.flask++;
    },
  },
});
Sinkers.add('knot', {
  name: 'The Second Knot',
  text: 'Tied above the first, by someone who did not trust the first.',
  rule: 'Slip a blow at the last moment and your breath comes back.',
  on: {
    dodge(d, p) {
      p.st = min(100, p.st + 32);
    },
  },
});
Sinkers.add('tongue', {
  name: 'Tongue of a Small Bell',
  text: 'It rang for a boat of four. It still counts four.',
  rule: 'A full slam rings out half as wide again.',
  mods: { shock: 1.3 },
});
Sinkers.add('ring', {
  name: 'A Wedding Ring',
  text: 'Worn thin on one side, where the thumb turned it.',
  rule: 'Once between rests, the blow that should end you leaves you standing.',
  on: {
    dying(d, p, st) {
      if (st.ring) return;
      st.ring = 1;
      d.spare = 1;
    },
  },
});
Sinkers.add('cork', {
  name: 'Cork That Will Not Float',
  text: 'Everyone who has thrown it back has found it in a pocket.',
  rule: 'The anchor flies further, and hauling hurts them.',
  mods: { cast: 1.3, haul: 2.2 },
});
Sinkers.add('thimble', {
  name: 'Barnacled Thimble',
  text: 'She mended nets in the dark. The needle is still in it, somewhere.',
  rule: 'Each blow you land in a row is harder than the last, until you are hit.',
  on: {
    hit(d, p, st) {
      st.thimble = min(8, (st.thimble || 0) + 1);
      p.row = 1 + st.thimble * 0.035;
    },
    hurt(d, p, st) {
      st.thimble = 0;
      p.row = 1;
    },
    rest(d, p) {
      p.row = 1;
    },
  },
});
Sinkers.add('letter', {
  name: 'A Letter, Wet Through',
  text: 'Only the greeting can be read. It is not your name, but you keep checking.',
  rule: 'Foes leave more nacre. You are easier to hurt.',
  mods: { nacre: 1.3, hurt: 1.12 },
});
Sinkers.add('tooth', {
  name: "Grey Mare's Tooth",
  text: 'What the shore folk called the seventh wave. One of them bit it, and won.',
  rule: 'Blows out of a run and from a height fall much harder.',
  mods: { run: 1.4 },
});
Sinkers.add('whistle', {
  name: "Tender's Whistle",
  text: 'Two short for slack. One long for haul. There is no call for I am still here.',
  rule: 'Hauling gives you breath instead of taking it.',
  on: {
    hauled(d, p) {
      p.st = min(100, p.st + 34);
    },
  },
});
Sinkers.add('candle', {
  name: 'Cold Candle',
  text: 'It was lit once, for someone at sea. It is warm on the side that faces you.',
  rule: 'Nearly spent, you hit far harder.',
  on: {
    frame(d, p) {
      p.low = p.hp < p.maxHp * 0.3 ? 1.35 : 1;
    },
  },
});
Sinkers.add('deadeye', {
  name: 'Deadeye',
  text: 'A block with three holes, from the rigging. From some angles it is appalled.',
  rule: 'The flare answers blows for longer, and costs more.',
  mods: { parry: 0.09 },
  on: {
    flare(d, p) {
      p.st = max(-18, p.st - 8);
    },
  },
});
Sinkers.add('float', {
  name: 'Green Glass Float',
  text: 'Somebody breathed into this. It is still in there.',
  rule: 'You fall slowly, and land where you like.',
  mods: { fall: 0.62 },
});
Sinkers.add('nail', {
  name: 'Coffin Nail, Unused',
  text: 'There was a boat, so they did not need the box. Then there was no boat.',
  rule: 'More life. Drinking gives less of it back.',
  mods: { hp: 1.28, heal: 0.72 },
});
Growth.tally();

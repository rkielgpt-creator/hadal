// ───────────────────────── the Toll: ring at a beacon, and the drowned come up for as long as you can stand ─────────────────────────
// Waves rise round a kindled beacon. After each he takes one gift, which lasts until the ringing stops, or stops and keeps what he has earned.
// Drowning loses the nacre that was not yet taken. Walking away ends it and keeps it. The deepest wave in each region is remembered.
// Who comes follows the table of the landscape he stands in (Clime.table: over Regions.defs.<id>.foes), so new creatures join in by being listed there.
const GIFTS = [
  { id: 'iron', name: 'Heavier iron', text: '12% more damage.', mods: { dmg: 1.12 } },
  { id: 'breath', name: 'Longer breath', text: 'Spend 10% less stamina and recover it 12% faster.', mods: { stam: 0.9, regen: 1.12 } },
  { id: 'blood', name: 'Warmer blood', text: '14% more life.', mods: { hp: 1.14 } },
  { id: 'feet', name: 'Sure footing', text: 'Move 5% faster and roll 8% farther.', mods: { speed: 1.05, roll: 1.08 } },
  { id: 'eye', name: 'A steady eye', text: 'Last-instant rolls are easier, and counters hit 20% harder.', mods: { grace: 0.03, slip: 1.2 } },
  { id: 'salt', name: 'Salt in the wound', text: 'Striking back wins back 40% more lost life.', mods: { rally: 1.4 } },
  { id: 'oil', name: 'Good oil', text: 'Flares reach 25% farther and parry for 0.03 seconds longer.', mods: { flare: 1.25, parry: 0.03 } },
  { id: 'breaker', name: 'Breaking swell', text: '20% more stagger damage.', mods: { poise: 1.2 } },
  { id: 'cup', name: 'A second cup', text: 'Two drinks of light, now.', take: p => (p.flask = min(p.maxFlask, p.flask + 2)), when: p => p.flask < p.maxFlask },
];
const Toll = {
  NEAR: 23, // metres from the beacon at which he is warned
  END: 31, // and at which it is over
  on: null, // { b, n: wave, pot, wait, out: [spots], line: [who is still to come], card }
  best: {},
  // ───── where they may stand: open floor in sight of the beacon, on much the same level
  spots(b) {
    const live = World.live && World.live.get(b.node),
      solids = live && live.r ? live.r.solids : [],
      L = [];
    for (let i = 0; i < 72; i++) {
      const a = i * 2.399963,
        d = 4.5 + 6.5 * sqrt((i + 0.5) / 72),
        x = b.p[0] + sin(a) * d,
        z = b.p[2] + cos(a) * d;
      if (World.walk(x, z, b.p[1]) > -0.8 || solids.some(s => hypot(s[0] - x, s[1] - z) < s[2] + 0.7)) continue;
      let ok = abs(World.height(x, z, b.p[1]) - b.p[1]) < 1.6;
      for (let k = 2; ok && k < d; k += 0.6) ok = World.walk(b.p[0] + sin(a) * k, b.p[2] + cos(a) * k, b.p[1]) < -0.35;
      if (ok) L.push([x, World.height(x, z, b.p[1]), z]);
    }
    return L;
  },
  // the first shore teaches, and its script counts the fallen: no ringing there
  can(b) {
    return !this.on && b.on && b.node !== undefined && b.node !== null && !(G.region === 'shoal' && !Shoal.beyond) && this.who().length > 0 && this.spots(b).length >= 6;
  },
  // (own: of the region itself, whatever landscape he stands in)
  who(region = G.region, own) {
    const t = own ? (Regions.defs[region] || {}).foes || {} : Clime.table(region);
    return Object.keys(t).filter(id => {
      const d = Bestiary.defs[id];
      return t[id] > 0 && d && !(d.tags || []).includes('keeper') && !(d.packs || []).some(n => Assets.absent(n));
    });
  },
  cost: id => ENCOUNTER_COST[id] || 1,
  // who comes in wave n, in the order they come
  wave(n) {
    const t = Clime.table(),
      ids = this.who(),
      L = [];
    let left = 1.4 + 0.9 * n;
    while (L.length < 8 && left > 0.4) {
      const fit = ids.filter(id => this.cost(id) <= left + 0.4),
        from = fit.length ? fit : L.length ? [] : [ids.reduce((a, b) => (this.cost(b) < this.cost(a) ? b : a))];
      if (!from.length) break;
      let r = random() * from.reduce((s, id) => s + t[id], 0),
        id = from[from.length - 1];
      for (const q of from)
        if ((r -= t[q]) <= 0) {
          id = q;
          break;
        }
      L.push(id);
      left -= this.cost(id);
    }
    return L;
  },
  pay: n => 10 + 8 * n,
  crowd: n => (n < 4 ? 2 : n < 9 ? 3 : 4), // standing at once. Kept low for phones, and for fairness
  // ───── ringing
  start(b) {
    if (!this.can(b)) return false;
    this.on = { b, n: 0, pot: 0, wait: 1.8, out: [], line: [], at: this.spots(b), card: null, warned: false };
    Growth.gifts = [];
    this.bell(b, 0.8);
    UI.banner('You ring the beacon’s bell', 1.6, 1);
    Bus.emit('toll', { phase: 'start' });
    return true;
  },
  bell(b, r) {
    const c = [b.p[0], b.p[1] + b.h, b.p[2]];
    Snd.play('bell', { p: b.p, r });
    FX.dome(c, 5, [0.25, 0.6, 0.65], 0.9);
    FX.wave(b.p[0], b.p[2], 0.9, 9);
    G.shake(0.15);
  },
  next() {
    const T = this.on;
    T.n++;
    T.line = this.wave(T.n);
    T.fifth = T.n % 5 === 0; // the first of every fifth wave has been down there longer
    for (const s of T.out) if (!s.foe) G.removeFoe(s);
    T.out = T.out.filter(s => s.foe);
    this.weigh();
    UI.banner('Wave ' + T.n, 1.5, 1);
    this.bell(T.b, max(0.55, 1 - T.n * 0.03));
    T.gap = 0.7;
    T.fighting = true;
  },
  // the sea leans harder on him with every wave
  weigh() {
    Growth.toll = this.on ? { hurt: 1 + 0.035 * (this.on.n - 1) } : null;
    Growth.tally();
  },
  alive: s => !s.dead && G.spots.includes(s) && !(s.foe && s.foe.gone),
  call(id) {
    const T = this.on,
      p = G.player.pos,
      up = T.out.filter(this.alive),
      far = T.at.filter(q => dist2(q, p) > 4.5),
      open = far.length ? far : T.at;
    let best = open[0],
      bs = -1e9;
    for (const q of open) {
      const s = min(dist2(q, p), 9) + 0.6 * up.reduce((m, o) => min(m, o.foe ? dist2(o.foe.pos, q) : 6), 6) + random() * 2.5;
      if (s > bs) {
        bs = s;
        best = q;
      }
    }
    const strong = (1 + 0.05 * (T.n - 1)) * (T.fifth ? 1.8 : 1);
    T.fifth = false;
    // traits grow common as the ringing goes on, and whoever leads a fifth wave always has one
    const odd = strong >= 1.8 || random() < min(0.6, 0.09 * (T.n - 1));
    const s = G.spawnFoe(id, { trait: odd, x: best[0], z: best[2], yaw: yawOf(best, p), guest: true, ...(id === 'chorister' ? { sleep: true, trig: 0 } : {}) });
    T.out.push(s);
    s.then(f => {
      if (!f) return;
      f.maxHp = f.hp = f.ghost = f.maxHp * strong;
      if (f.dormant && f.wake) f.wake(true);
      else {
        FX.splashOrDust(best, 1.4);
        FX.column([best[0], max(0, best[1]), best[2]], 0.7, 2.6, [0.1, 0.32, 0.34], 0.9);
        Snd.play('emerge', { p: best });
        if (f.rouse) f.rouse(true);
      }
    });
  },
  // ───── each frame
  frame(dt) {
    const T = this.on,
      p = G.player;
    if (!T || G.mode !== 'play' || p.dead || G.cut || T.card) return;
    const d = dist2(T.b.p, p.pos);
    if (d > this.END) return this.finish('left');
    if (d > this.NEAR !== T.warned) {
      T.warned = !T.warned;
      if (T.warned) UI.note({ title: 'You’re walking away from the bell', text: 'Go back to the beacon to fight on. If you keep walking, it’s over, and you keep what you’ve won.', secs: 5, now: true, valid: () => this.on === T && T.warned });
    }
    if (!T.fighting) {
      if ((T.wait -= dt) > 0) return;
      if (T.n === 0) this.next();
      else if (p.state === 'move') this.choose();
      return;
    }
    const up = T.out.filter(this.alive);
    if (T.line.length && up.length < this.crowd(T.n) && (T.gap -= dt) <= 0) {
      T.gap = 1.1;
      this.call(T.line.shift());
    } else if (!T.line.length && !up.length) this.cleared();
  },
  cleared() {
    const T = this.on,
      p = G.player;
    T.fighting = false;
    T.wait = 1.7;
    T.pot += this.pay(T.n);
    p.healT = max(p.healT, p.maxHp * 0.2);
    const r = G.region,
      was = this.best[r] || 0;
    this.best[r] = max(was, T.n);
    if (T.n >= 5 && !Growth.own.includes('clapper')) Growth.give('clapper');
    FX.embers([T.b.p[0], T.b.p[1] + T.b.h, T.b.p[2]], 30, 2.6);
    Bus.emit('toll', { phase: 'cleared', n: T.n });
    Save.soon('toll');
  },
  offer() {
    const p = G.player,
      L = GIFTS.filter(g => !g.when || g.when(p)),
      out = [];
    while (out.length < 3) out.push(L.splice(floor(random() * L.length), 1)[0]);
    return out;
  },
  choose() {
    if (Layer.top || App.paused) return;
    const T = this.on,
      then = f => () => {
        App.paused = false;
        App.last = performance.now();
        f();
      };
    Input.let();
    App.paused = true;
    T.card = Layer.card({
      title: `Wave ${T.n} beaten`,
      say: `Take one gift and fight the next wave, or stop and keep ${T.pot} nacre. If you drown, you lose it.`,
      cls: 'bearings',
      back: null,
      acts: [
        ...this.offer().map(g => ({ t: `<b>${g.name}</b><small>${g.text}</small>`, f: then(() => this.take(g)) })),
        { t: `Stop, and take ${T.pot} nacre`, f: then(() => this.finish('stopped')) },
      ],
    });
  },
  take(g) {
    const T = this.on,
      p = G.player;
    if (!T || !T.card) return;
    T.card = null;
    const was = p.maxHp;
    if (g.mods) Growth.gifts.push(g);
    if (g.take) g.take(p);
    this.next();
    p.hp += max(0, p.maxHp - was);
    Snd.play('tie', { v: 0.8 });
  },
  // why: stopped, left, lost (drowned), gone (the descent was put away)
  finish(why) {
    const T = this.on;
    if (!T) return;
    this.on = null;
    if (T.card) {
      T.card.close();
      App.paused = false;
    }
    Growth.gifts = [];
    this.weigh();
    const p = G.player;
    p.hp = min(p.hp, p.maxHp);
    p.flask = min(p.flask, p.maxFlask);
    // those still standing go back down. The fallen may lie where they are until the next rest
    for (const s of T.out)
      if (this.alive(s) || !s.foe) {
        if (s.foe && why !== 'gone') FX.splashOrDust(s.foe.pos, 1.2);
        G.removeFoe(s);
      }
    if (why === 'stopped' || why === 'left') {
      if (T.pot) Growth.earn(T.pot);
      const n = T.fighting ? T.n - 1 : T.n;
      this.bell(T.b, 1.2);
      UI.note({ title: 'The bell has stopped', text: n ? `You beat ${n} ${n === 1 ? 'wave' : 'waves'} and won ${T.pot} nacre.` : 'You left before you had beaten the first wave.', secs: 5 });
      Save.soon('toll');
    }
    Bus.emit('toll', { phase: 'end', why, n: T.n });
  },
  // what the beacon says beside the bell
  tell() {
    const n = this.best[G.region];
    return n ? `Fight waves of foes. Your best: ${n}` : 'Fight waves of foes for nacre';
  },
};
Save.part('toll', {
  save: () => ({ best: Toll.best }),
  load(o) {
    Toll.finish('gone');
    Toll.best = {};
    for (const r in (o && o.best) || {}) if (Regions.defs[r]) Toll.best[r] = max(0, o.best[r] | 0);
  },
  fresh() {
    Toll.finish('gone');
    Toll.best = {};
  },
});
Bus.on('frame', t => Toll.frame(t.dt));
Bus.on('death', () => Toll.finish('lost'));
for (const ev of ['region', 'arrive', 'title']) Bus.on(ev, () => Toll.finish('gone'));

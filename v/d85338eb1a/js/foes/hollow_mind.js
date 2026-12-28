// ───────────────────────── the Hollow Fathomer, part 4: how he makes up his mind ─────────────────────────
// The kit's Mind chooses blows and ground. This adds what a duellist has: eyes that notice what you begin, hands that answer a moment late
// (never sooner than a person could), a stamina line that runs out like yours, and for each of the fourteen a habit you can learn.

// ───────── what you do, remembered. The last of them goes by it
const Mimic = {
  n: {}, // after this → that, how often
  was: '',
  last: 0,
  total: 0,
  // the hero's state in words that a Hollow could also do
  word(p) {
    const s = p.state;
    if (/^(L1|D2|RO)$/.test(s)) return 'cut';
    if (/^L2$/.test(s)) return 'cross';
    if (/^(L3|BA)$/.test(s)) return 'lunge';
    if (/^(H1|H2|PL)/.test(s)) return 'drop';
    if (/^(H3|L3w)$/.test(s)) return 'round';
    if (/^(RA|RH)$/.test(s)) return 'drag';
    if (/^SH$/.test(s)) return 'shove';
    if (/^cast/.test(s)) return 'cast';
    if (s === 'roll' || s === 'back') return 'roll';
    if (s === 'flare') return 'flare';
    if (s === 'drink') return 'drink';
    return '';
  },
  see() {
    const p = G.player,
      s = p && p.state;
    if (!p || p.dead) return;
    if (s !== this.st) {
      this.st = s;
      const w = this.word(p);
      if (!w || (w === this.was && /^cast/.test(s))) return;
      if (!G.foes.some(f => !f.dead && !f.dormant && !f.gone && f.roused !== false && dist2(f.pos, p.pos) < 9)) return;
      const from = G.time - this.last < 1.4 ? this.was : 'rest',
        N = (this.n[from] = this.n[from] || {});
      N[w] = min(400, (N[w] || 0) + 1);
      this.total++;
      this.was = w;
      this.last = G.time;
    }
  },
  // what you would do next. '' when too little has been seen
  next(after) {
    const N = this.n[after] || this.n.rest;
    if (!N || this.total < 24) return '';
    let s = 0;
    for (const k in N) s += N[k];
    let r = random() * s;
    for (const k in N) if ((r -= N[k]) <= 0) return k;
    return '';
  },
};
Bus.on('frame', () => Mimic.see());

const HOL_PLANS = {
  // keep you where the pole can reach and you cannot
  keep: {
    time: [0.6, 1.5],
    want: m => (m.K.arm === 'pike' ? 0.9 + (m.d < 1.8 ? 0.9 : 0) : -1),
    start(m) {
      m.way = random() < 0.5 ? 1 : -1;
    },
    go(m) {
      const e = m.d - 2.5;
      m.step(clamp(e * 1.3, -1.25, 0.8) * (e < 0 ? m.f.speed.back * 1.15 : m.f.speed.walk), m.way * m.f.speed.side * 0.6);
    },
  },
  // get away. Not far; far enough to do something private
  flee: {
    time: [1.2, 2.4],
    want: m =>
      m.K.flees
        ? (m.f.lit > 0.25 && m.K.hoards ? 3 : 0) + (m.fright > 0.45 ? 1.6 * m.K.flees : 0) - (m.d > 6.5 ? 3 : 0) - (m.sinceFled < 5 ? 1.2 : 0)
        : -1,
    start(m) {
      m.fled = G.time;
      m.way = random() < 0.5 ? 1 : -1;
    },
    go(m) {
      const f = m.f;
      m.step(-f.speed.run * 0.9, m.way * f.speed.side * 0.7);
      // running, he turns his back
      if (m.d > 1.6) f.want.yaw = atan2(f.want.x, f.want.z);
      f.want.turn = 1.3;
    },
    until: m => m.d > 7 || m.f.stuck > 0.25,
  },
  // walk at you. She does not know another way to go
  tread: {
    time: [2, 4],
    want: m => (m.K.treads ? 3 : -1),
    go(m) {
      m.step(m.d > 0.7 ? m.f.speed.walk : 0, 0);
    },
  },
};

class HollowMind extends Mind {
  constructor(f, o, K) {
    super(f, { ...o, plans: { ...HOL_PLANS, ...(o.plans || {}) } });
    this.K = K;
    // hands: how readily each answer comes, 0..1. eye: seconds before he has understood what you are doing
    this.S = { dodge: 0.4, hop: 0.25, parry: 0.2, thief: 0.4, thirst: 0.4, eye: 0.24, ...(K.skill || {}) };
    this.seen = [];
  }
  reset() {
    super.reset();
    this.seen = [];
    this.pc = null;
    this.pt0 = 0;
    this.sinceFled = 9;
    this.fled = -9;
    this.dodged = -9;
    this.dodges = 0;
    this.sipped = -9;
    this.sips = 0;
    this.step3 = 0;
    this.combo = null;
    this.saw = '';
  }
  // ── eyes: runs whatever he is doing
  eyes(dt) {
    const p = G.player,
      c = p.clip,
      now = G.time;
    this.sinceFled = now - this.fled;
    // did you just begin something?
    if (c && (c !== this.pc || p.ct < this.pct - 0.02)) {
      const s = p.state,
        k = /^cast[WT]/.test(s)
          ? 'cast'
          : c.hit
            ? c.heavy || /^(H|PL)/.test(s)
              ? 'heavy'
              : 'swing'
            : s === 'flare'
              ? 'flare'
              : s === 'drink'
                ? 'drink'
                : s === 'roll' || s === 'back'
                  ? 'roll'
                  : '';
      if (k) this.seen.push({ k, t: now, eye: this.S.eye * rnd(0.85, 1.3) });
    }
    this.pc = c;
    this.pct = c ? p.ct : 0;
    for (const e of this.seen)
      if (!e.done && now - e.t >= e.eye) {
        e.done = 1;
        this.saw = e.k;
        this.answer(e, now - e.t);
      }
    if (this.seen.length && now - this.seen[0].t > 1.5) this.seen.shift();
  }
  // ── hands
  answer(e, age) {
    const f = this.f,
      p = G.player,
      S = this.S,
      T = this.te;
    if (f.dead || G.cut || p.dead) return;
    const d = f.dist(),
      facing = abs(wrapA(yawOf(p.pos, f.pos) - p.yaw)) < 1,
      free = f.state === 'fight',
      winding = f.state === 'attack' && f.ct < f.peak;
    if (e.k === 'flare') {
      if (winding && !f.clip.fake && random() < T.cunning * 1.1) {
        // he lets it burn out with his arm still up
        f.warp.hold = max(f.warp.hold, f.warp.held + 0.5);
        return;
      }
      if (free && f.canCatch() && d < 4.6 && random() < S.thief) f.gesture('catch');
      return;
    }
    if (e.k === 'roll') {
      if (winding && random() < T.cunning * 0.8) f.warp.hold = max(f.warp.hold, f.warp.held + 0.32);
      return;
    }
    if (!free || this.honours()) return;
    if (e.k === 'swing' || e.k === 'heavy' || e.k === 'cast') {
      const reach = e.k === 'cast' ? 8 : e.k === 'heavy' ? 2.9 : 2.3;
      if (!facing || d > reach) return;
      const fresh = sat(this.breath / 45),
        lately = sat((G.time - this.dodged) / 2.6), // nobody dodges for ever
        near = 1 - sat((d - 1.2) / 1.6) * 0.5,
        hard = e.k === 'heavy' ? 1.5 : 1;
      const W = {
        roll: S.dodge * fresh * lately * near * hard,
        hop: e.k === 'cast' ? 0 : S.hop * fresh * (0.4 + 0.6 * lately),
        parry: e.k === 'swing' && f.canParry() ? S.parry * fresh * (0.55 + 0.6 * sat(Watch.greed / 4)) : 0,
        trade: 0.35 * T.bold * (this.drive > 0.5 ? 1 : 0.3),
        nothing: 0.75,
      };
      let s = 0;
      for (const k in W) s += W[k];
      let r = random() * s,
        pick_ = 'nothing';
      for (const k in W)
        if ((r -= W[k]) <= 0) {
          pick_ = k;
          break;
        }
      if (pick_ === 'roll') f.tumble(this.wayOut());
      else if (pick_ === 'hop') f.gesture('hop');
      else if (pick_ === 'parry') f.gesture('parry');
      else if (pick_ === 'trade') this.cool = 0;
    }
  }
  // which way to throw himself: across you, or past you, whichever has floor
  wayOut() {
    const f = this.f,
      to = yawOf(f.pos, G.player.pos),
      s = random() < 0.5 ? 1 : -1,
      L = this.K.into && random() < this.K.into ? [0.35 * s, -0.35 * s, 1.5 * s, -1.5 * s, PI] : [1.7 * s, -1.7 * s, 2.6 * s, -2.6 * s, PI];
    for (const a of L) if (f.room(to + a, 2.6)) return to + a;
    return to + PI;
  }
  // some of them will not strike a person who is down, or drinking
  honours() {
    if (!this.K.honour) return false;
    const a = (Watch.at(0.2) || {}).act;
    return a === 'down' || a === 'drink';
  }
  timing(n) {
    const t = super.timing(n),
      K = this.K;
    t.wind *= n.slow || 1;
    if (K.odd) {
      // drunk, or not drunk: nobody can say when it will fall
      t.wind *= rnd(0.8, 1.5);
      if (random() < 0.4) t.hold = rnd(0.2, 1) * (n.hold || 0.4);
    }
    if (K.even) {
      t.wind = (n.slow || 1) * K.even;
      t.hold = 0;
      t.rec = 1;
    }
    if (this.f.frenzy) {
      t.wind *= 0.8;
      t.hold *= 0.3;
    }
    return t;
  }
  think(dt) {
    const f = this.f,
      K = this.K;
    if (this.honours()) {
      super.think(0); // keep looking at you
      f.want.x = f.want.z = 0;
      this.cool = max(this.cool, 0.7);
      this.next = null;
      f.courtesy = 1;
      return null;
    }
    // badly hurt, and you are far enough away
    if (this.thirsty()) {
      f.gesture('drink');
      return null;
    }
    if (this.combo) {
      const n = this.combo.shift();
      if (!this.combo.length) this.combo = null;
      if (n === 'hop' || n === 'knock') f.gesture(n);
      else if (f.moves[n]) return n;
      return null;
    }
    const n = super.think(dt);
    if (K.habit) {
      const h = K.habit(f, this, n, dt);
      if (h !== undefined) return h;
    }
    // past you, and round
    if (n && K.into && this.d > 1.6 && this.d < 4.4 && this.breath > 35 && random() < K.into) {
      const to = yawOf(f.pos, G.player.pos);
      f.tumble(to + pick([-0.32, 0.32]), 1);
      return null;
    }
    return n;
  }
  // one blow into another
  follow(name) {
    const L = this.combo;
    if (L && L.length) {
      if (!this.f.moves[L[0]]) return null;
      const n = L.shift();
      if (!L.length) this.combo = null;
      return n;
    }
    return this.mid3 ? null : super.follow(name);
  }
  thirsty() {
    const f = this.f,
      hp = f.hp / f.maxHp;
    if (!f.lamp || G.time - this.sipped < 7 || this.cool > 0.5) return false;
    if (hp > (f.lit > 0.25 ? 0.75 : 0.45) || this.d < (f.lit > 0.25 ? 3.2 : 3.8)) return false;
    if (f.lit <= 0.25 && !f.swallow && this.sips > (this.K.sips || 1)) return false; // he has learnt that there is nothing in it
    if (random() > this.S.thirst * 0.06) return false;
    this.sipped = G.time;
    this.sips++;
    return true;
  }
  began(name) {
    super.began(name);
    this.saw = '';
  }
}
// ───────────────────────── habits. (creature, mind, what the kit would do now) → a move, null for nothing, or undefined to leave it alone
const HABITS = {
  // three knocks, three blows, one step back. Until he is nearly dead; then he does not wait for the third knock
  threes(f, m, n) {
    if (n && !m.mid3) {
      const late = f.hp < f.maxHp * 0.34;
      m.mid3 = 1;
      m.combo = late ? [pick(['cut', 'lunge']), 'cross', 'hop'] : ['cut', 'cross', 'lunge', 'hop'];
      f.knocks = late ? 2 : 3;
      f.gesture('knock');
      return null;
    }
    m.mid3 = 0;
    return n;
  },
  // cornered or nearly gone, he stops being careful
  cornered(f, m, n) {
    const c = f.hp < f.maxHp * 0.3 || (m.plan === 'flee' && f.stuck > 0.2);
    if (c && !f.frenzy) {
      f.frenzy = 1;
      f.maxRun = 7;
      f.speed.walk *= 1.4;
      m.te.bold = 1;
      m.te.fear = 0.05;
      m.te.tempo *= 1.2;
      m.breath = 100;
      f.gesture('bare');
      return null;
    }
    return undefined;
  },
  // he does what you do
  mirror(f, m, n) {
    if (!n) return undefined;
    const w = Mimic.next(m.lastWord || 'rest');
    m.lastWord = w || n;
    if (!w || w === 'flare') return undefined;
    if (w === 'roll') {
      f.tumble(m.wayOut());
      return null;
    }
    if (w === 'drink') return undefined;
    return f.moves[w] && m.fits(f.moves[w]) ? w : undefined;
  },
};

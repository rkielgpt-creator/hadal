// ───────────────────────── traits: what the deep has done to some of the ordinary ones ─────────────────────────
// A few foes on decided ground, and more of them the longer the Toll rings, carry one trait. It shows as a light of its own colour, is named
// the first time it is met, and has an answer. The seed of the spot decides, so whoever returns after a rest returns as he was.
// Nothing here knows any creature: it works on what every Creature has (hurt, onLanded, speed, mind). `plain` in a Bestiary entry keeps it out.
// Traits.add(id, { name, text, light: 'the colour, for the handbook', c: colour, w: weight, start(f), hurt(f, d, poise, h) → d, landed(f), died(f), frame(f, dt) })
const Traits = Registry('trait');
Object.assign(Traits, {
  RATE: 0.18, // of the foes on decided ground
  // called as a creature is stood up
  give(f, o) {
    if (f.keeper || (f.def.tags || []).includes('keeper') || typeof f.hurt !== 'function') return void (f.trait = null);
    const hurt = f.hurt;
    f.hurt = function (d, poise, h) {
      if (!this.dead && !this.dormant) d = Traits.soften(this, d, poise, h);
      return hurt.call(this, d, poise, h);
    };
    const t = (f.trait = this.pick(f, o)); // over the wish of the same name that came in with o
    if (!t) return;
    const base = f.nacre !== undefined ? f.nacre : f.def.nacre !== undefined ? f.def.nacre : 25;
    f.nacre = round(base * (t.pay || 1.6));
    for (const a of f.acts || [f.act]) if (a) a.tint = (a.tint || [1, 1, 1]).map((v, i) => v * lerp(1, t.c[i], 0.35));
    if (t.landed) {
      const was = f.onLanded;
      f.onLanded = function (...a) {
        if (was) was.apply(this, a);
        t.landed(this);
      };
    }
    if (t.start) t.start(f);
  },
  // o.trait: a name, true for any, false for none; otherwise the spot's own seed says
  pick(f, o) {
    if (o.trait === false || f.def.plain) return null;
    if (typeof o.trait === 'string') return this.get(o.trait);
    if (!o.trait && (o.node === undefined || o.duel || o.seed === undefined || (gmix(o.seed, 4041) >>> 0) % 1000 >= this.RATE * 1000)) return null;
    const L = Object.values(this.defs),
      sum = L.reduce((s, t) => s + (t.w || 1), 0);
    let r = (o.trait ? random() : ((gmix(o.seed, 977) >>> 0) % 1000) / 1000) * sum;
    for (const t of L) if ((r -= t.w || 1) < 0) return t;
    return L[0];
  },
  soften(f, d, poise, h) {
    if (f.trait && h && h.by === G.player && Growth.worn.includes('manacle')) d *= 1.15;
    if (f.trait && f.trait.hurt) d = f.trait.hurt(f, d, poise, h);
    // a bellwether near by takes the edge off every blow but those meant for itself
    const b = G.foes.find(o => o !== f && o.trait === this.defs.bellwether && !o.dead && !o.dormant && !o.gone && dist2(o.pos, f.pos) < 8);
    return b && f.trait !== b.trait ? d * 0.6 : d;
  },
  frame(dt) {
    if (G.mode !== 'play') return;
    const p = G.player;
    for (const f of G.foes) {
      const t = f.trait;
      if (!t || f.dead || f.dormant || f.gone || f.far) continue;
      const d = dist2(f.pos, p.pos);
      if (d > 32) continue;
      const k = 0.75 + 0.25 * sin(G.time * 2.4 + (f.seed || 0)),
        q = f.core();
      const h = G.headOf(f),
        m = [h[0], h[1] + 0.34 + 0.03 * sin(G.time * 1.7), h[2]]; // a mote over the head, to be known by in a crowd
      FX.glows.push({ p: q, s: 0.75, c: vmul(t.c, 0.42 * k), t: 6, r: G.time * 0.25 }, { p: m, s: 0.075, c: vmul(t.c, 2.6 * k) }, { p: m, s: 0.3, c: vmul(t.c, 0.5 * k) });
      if (random() < dt * 3 * FX.q) FX.embers(q, 1, 0.7, vmul(t.c, 1.8));
      if (t.frame) t.frame(f, dt);
      if (d < 10 && f.roused && !G.cut && !G.did['trait.' + t.id]) {
        G.did['trait.' + t.id] = 1;
        if (Opt.get('hints')) UI.note({ title: t.name, text: t.text, secs: 6, wait: 40, again: () => (G.did['trait.' + t.id] = 0) });
      }
    }
  },
});
Traits.add('barnacled', {
  name: 'Barnacled',
  text: 'Its crust stops most of each blow. Heavy strikes crack it.',
  light: 'Grey-green',
  c: [0.75, 0.85, 0.7],
  start(f) {
    f.crust = 75;
  },
  hurt(f, d, poise, h) {
    if (f.crust <= 0) return d;
    f.crust -= poise * (h && h.heavy ? 1.5 : 1);
    const p = (h && h.p) || f.core();
    Impact.chips(p, 0.3, 0.9);
    if (f.crust > 0) {
      Snd.play('crustHit', { p });
      return d * 0.4;
    }
    FX.flash(p, 1.4, [0.9, 1, 0.8], 0.25, 0);
    Impact.chips(p, 0.5, 2.2);
    Snd.play('crustCrack', { p });
    G.shake(0.2);
    return d;
  },
});
Traits.add('riptide', {
  name: 'Riptide',
  text: 'It’s faster than the rest of its kind, but it has less life.',
  light: 'Blue',
  c: [0.35, 0.8, 1.5],
  start(f) {
    f.maxHp = f.hp = f.ghost = f.maxHp * 0.8;
    if (f.speed) for (const k of ['walk', 'run', 'side', 'back', 'accel']) f.speed[k] *= 1.25;
    if (f.mind && f.mind.te) f.mind.te.tempo *= 1.2;
  },
});
Traits.add('thirsting', {
  name: 'Thirsting',
  text: 'Each time it hits you, it heals itself and takes some of your stamina.',
  light: 'Red',
  c: [1.5, 0.3, 0.4],
  landed(f) {
    if (f.dead) return;
    f.hp = min(f.maxHp, f.hp + f.maxHp * 0.18);
    G.player.st = max(-18, G.player.st - 25);
    FX.flash(f.core(), 1.2, [1.6, 0.3, 0.4], 0.35);
    Snd.play('drinkBlow', { p: f.core() });
  },
});
Traits.add('lampdrunk', {
  name: 'Lamp-drunk',
  text: 'A moment after it falls, it bursts. Stand clear, or make it fall next to other foes.',
  light: 'Amber',
  c: [1.5, 0.75, 0.22],
  died(f) {
    const at = f.pos.slice(),
      fuse = 1.15,
      t0 = G.time,
      r = 2.7,
      burn = () => {
        const k = sat((G.time - t0) / fuse);
        if (!f.gone && f.row >= 0) [at[0], at[1], at[2]] = f.pos; // it may be on its way somewhere
        const q = [at[0], at[1] + 0.5, at[2]];
        if (k < 1) {
          if (random() < 0.5) FX.embers(q, 1, 1 + 2 * k);
          FX.glows.push({ p: q, s: 0.3 + 0.8 * k, c: [1.8 * k, 0.85 * k, 0.25 * k] });
          return G.after(0, burn);
        }
        FX.flash(q, 2.8, [3, 1.5, 0.5], 0.4);
        FX.dome(q, r, [1.4, 0.65, 0.2], 0.45);
        FX.embers(q, 30, 4);
        G.shake(0.45);
        Snd.play('burn', { p: q });
        G.areaHit(at, r, 45, 40, new Set([f]));
        const p = G.player;
        if (dist2(p.pos, at) < r + p.r && abs(p.pos[1] - at[1]) < 2) p.takeHit({ dmg: 20, kind: 'heavy', foe: null, parry: false, from: at });
      };
    FX.wave(at[0], at[2], 0.8, r, (1.85 * r) / fuse, 0.3); // it gets there as the burst does
    Snd.play('lampFuse', { p: at });
    burn();
  },
});
Traits.add('bellwether', {
  name: 'Bellwether',
  text: 'While it’s standing, the foes around it take less harm. Beat it first.',
  light: 'Violet',
  c: [0.8, 0.45, 1.5],
  w: 0.7,
});
Traits.add('pearlbearing', {
  name: 'Pearl-bearing',
  text: 'It has more life than the rest of its kind, and it leaves much more nacre behind.',
  light: 'Pale gold',
  c: [1.3, 1.15, 0.8],
  w: 0.6,
  pay: 3.5,
  start(f) {
    f.maxHp = f.hp = f.ghost = f.maxHp * 1.35;
  },
});
Bus.on('frame', t => Traits.frame(t.dt));
Bus.on('kill', ({ foe: f }) => f && f.trait && f.trait.died && f.trait.died(f));

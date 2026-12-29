

const FAR = 46;
const COMES = 64, GOES = 84;
const listDrop = (l, x) => {
  const i = l.indexOf(x);
  if (i >= 0) l.splice(i, 1);
};
Object.assign(G, {
  spots: [],
  queue: [],
  fell: {},
  slain: {},
  marks: [null, null, null],



  spawnFoe(id, o = {}) {
    const s = { id, o, foe: null, dead: !!(o.key && (this.slain[o.key] || this.fell[o.key])) };
    s.ready = new Promise(r => (s.ok = r));
    s.then = (a, b) => s.ready.then(a, b);
    this.spots.push(s);
    if (s.dead) s.ok(null);
    else if (this.mode === 'away' || this.off(s) > COMES || !this.fill(s)) this.queue.push(s);
    return s;
  },

  removeFoe(x) {
    const s = x && (x.spot || x);
    if (!s) return;
    if (s.foe) this.clearFoe(s.foe);
    listDrop(this.spots, s);
    listDrop(this.queue, s);
    if (s.ok) s.ok(null);
  },

  off(s, q) {
    const o = s.o, p = this.player.pos;
    if (o.node === undefined || o.guest || o.keeper || o.x === undefined) return 0;
    return hypot((q ? q[0] : o.x) - p[0], (q ? q[2] : o.z) - p[2]) - max(0, (o.far || FAR) - FAR);
  },

  serve() {
    if (this.mode === 'away') return;
    if (this.queue.length) {
      let one = false;
      if (R.rowsFree() < 5) this.queue.sort((a, b) => this.off(a) - this.off(b));
      this.queue = this.queue.filter(s => {
        if (this.off(s) < COMES) {
          if (one && this.mode === 'play' && !this.moving) return true;
          const n = this.foes.length,
            done = this.fill(s);
          if (this.foes.length > n) one = true;
          return !done;
        }
        const d = Bestiary.get(s.id);
        if (d && !s.sent) (s.sent = 1), Assets.want(d.packs || []);
        return true;
      });
    }

    if ((this.beat || 0) % 45 === 0)
      for (const f of this.foes.slice()) {
        const s = f.spot;
        if (!s || f.keeper || f.dead || f.gone || f.roused || f === this.bossF || f === this.player.lock || f.hp < f.maxHp || min(this.off(s), this.off(s, f.pos)) < (R.rowsFree() < 5 ? FAR + 8 : GOES)) continue;
        this.clearFoe(f);
        this.queue.push(s);
      }
  },

  fill(s) {
    const d = Bestiary.get(s.id),
      packs = (d && d.packs) || [];
    if (!d || packs.some(n => Assets.absent(n))) {
      console.warn(`no creature "${s.id}" to put at ${s.o.x},${s.o.z}`);
      listDrop(this.spots, s);
      s.ok(null);
      return true;
    }
    if (!Assets.want(packs)) {

      if (!s.asked)
        s.asked = Promise.all(packs.map(n => Assets.load(n, { now: true }))).then(
          () => this.serve(),
          () => (s.asked = null),
        );
      return false;
    }
    const row = R.takeRow();
    if (row < 0) return false;
    let f;
    try {
      f = new d.cls(Assets.all, row, { ...s.o });
    } catch (e) {
      R.freeRow(row);
      listDrop(this.spots, s);
      s.ok(null);
      console.error(`[${s.id}] could not be made:`, e.stack || e);
      return true;
    }
    f.spot = s;
    f.def = d;
    f.far = true;
    f.row = row;
    f.name = f.name || d.name;
    f.keeper = !!(d.tags && d.tags.includes('keeper'));
    Clime.wears(f, s.o);
    Traits.give(f, s.o);
    s.foe = f;
    this.foes.push(f);
    s.ok(f);
    return true;
  },

  clearFoe(f) {
    if (this.player.lock === f) this.unlock();
    if (this.token === f) this.token = null;
    if (this.bossF === f) this.bossDone(f);
    try {
      if (f.dispose) f.dispose();
    } catch (e) {
      console.error(`[${f.spot.id}] dispose:`, e.stack || e);
    }
    const held = new Set();
    for (const k in f) for (const q of Array.isArray(f[k]) ? f[k] : [f[k]]) if (q && typeof q === 'object') held.add(q);
    for (const q of held) if (q instanceof Cloth) q.free();
    FX.trails = FX.trails.filter(t => !held.has(t));
    FX.flames = FX.flames.filter(t => !held.has(t));
    R.freeRow(f.row);
    f.row = -1;
    f.gone = true;
    if (f.spot && f.spot.foe === f) f.spot.foe = null;
    listDrop(this.foes, f);
  },

  restage(all) {
    for (const s of this.spots.slice()) {
      if (s.o.guest) {
        this.removeFoe(s);
        continue;
      }
      if (s.o.once && (s.dead || !all)) continue;
      if (s.foe) this.clearFoe(s.foe);
      s.dead = false;
      if (!this.queue.includes(s) && (this.mode === 'away' || this.off(s) > COMES || !this.fill(s))) this.queue.push(s);
    }
    this.fell = {};
    this.token = null;
    R.rings.fill(0);
  },

  clearFoes() {
    for (const s of this.spots.slice()) this.removeFoe(s);
    for (const f of this.foes.slice()) this.clearFoe(f);
    this.marks.fill(null);
  },
  stepFoes(dt) {
    const p = this.player,

      odd = (this.odd = this.odd ? 0 : 1),
      act = (this.acts_ || (this.acts_ = [[], []]))[odd],
      cloth = (this.cloths_ || (this.cloths_ = [[], []]))[odd];
    act.length = cloth.length = 0;
    for (const a of p.body.actors) act.push(a);
    for (const c of p.body.cloths) cloth.push(c);
    this.serve();
    let gone = 0;
    this.beat = (this.beat || 0) + 1;
    const all = this.foesNow || (this.foesNow = []);
    all.length = 0;
    for (const f of this.foes) all.push(f);
    for (const f of all) {
      if (f.gone) {
        gone++;
        continue;
      }
      World.ref = f.pos[1];
      if (f.within && f.within(dt)) continue;
      f.far = !f.keeper && !f.dormant && dist2(f.pos, p.pos) > (f.spot && f.spot.o.far ? f.spot.o.far : FAR);
      if (f.far) continue;

      let step = dt;
      const d = dist2(f.pos, p.pos);
      f.inEye = !!this.cut || d < 2.5 || R.inView(f.pos, 3.5);
      if (d > (f.inEye ? 13 : 4) && dt < 0.024 && f !== this.bossF && f !== p.lock && !f.keeper && f.state !== 'attack' && !this.cut && (d > 13 || (!f.airs && !(f.hitT > 0) && /^(fight|calm|wary)$/.test(f.state)))) {
        const n = f.inEye ? (d > 24 ? 2 : 1) : d > 24 ? 3 : 2;
        f.owed = (f.owed || 0) + dt;
        if (n > 1 && f.lived && (this.beat + (f.nth = f.nth || (this.nth = (this.nth || 0) + 1))) % n) {
          if (f.acts) for (const a of f.acts) act.push(a);
          else if (f.act) act.push(f.act);
          if (f.cloths && !f.dormant && f.inEye) for (const c of f.cloths) cloth.push(c);
          continue;
        }
        step = min(0.05, f.owed);
      }
      f.owed = 0;
      f.lived = true;
      try {
        f.update(step);
        if (f.flat) Pressed.lay(f, dt);
      } catch (e) {

        console.error(`[${f.spot ? f.spot.id : f.name}] left the stage:`, e.stack || e);
        f.gone = true;
        gone++;
        continue;
      }
      if (f.acts) for (const a of f.acts) act.push(a);
      else if (f.act) act.push(f.act);
      if (f.cloths && !f.dormant && f.inEye) for (const c of f.cloths) cloth.push(c);
      if (f.dead || f.dormant) continue;
      if (p.lock === f && this.mode === 'play' && !this.cut) {
        const q = f.lockP();
        FX.glows.push({ p: q, s: 0.055, c: [2.4, 2.2, 1.8] }, { p: q, s: 0.2, c: [0.35, 0.3, 0.2], t: 6, r: this.time * 0.6 });
      }
      if (f.open > 0) {
        const q = f.core();
        FX.glows.push({ p: q, s: 0.5 + 0.06 * sin(this.time * 9), c: [0.85, 0.42, 0.12], t: 6, r: this.time * 0.4 });
      }
    }
    if (gone) for (const f of this.foes.filter(f => f.gone)) this.clearFoe(f);
    for (const b of this.beacons) if (b.act && dist2(b.p, p.pos) < 60) act.push(b.act);
    for (const a of Climbs.acts) act.push(a);
    R.actors = act;
    R.cloths = cloth;
  },
  onKill(f) {
    const s = f.spot;
    this.kills++;
    if (this.player.lock === f) this.unlock();
    this.slowmo(0.35, 0.5);
    this.shake(0.4);
    if (s) {
      s.dead = true;
      if (s.o.key) (s.o.once ? this.slain : this.fell)[s.o.key] = 1;
    }
    const great = this.bossF === f;
    if (great) this.bossDone(f);
    Bus.emit('kill', { foe: f });
    if (great) Bus.emit('boss', { foe: f, phase: 'end' });
  },

  bossBegin(f) {
    this.bossF = f;
    UI.boss(f);
    Bus.emit('boss', { foe: f, phase: 'start' });
    if (Input.auto) this.lockOn(f);
  },

  bossPhase(f, n = 2) {
    Bus.emit('boss', { foe: f, phase: 'phase', n });
  },
  bossDone(f) {
    if (this.bossF !== f) return;
    this.bossF = null;
    UI.boss(null);
  },

  marked() {
    const M = this.marks,
      on = f => this.awake(f) && !f.gone && !f.far && f !== this.bossF && (f.seen > 0 || this.player.lock === f);
    for (let i = 0; i < 3; i++) if (!on(M[i])) M[i] = null;
    for (const f of this.foes)
      if (on(f) && !M.includes(f)) {
        const i = M.indexOf(null);
        if (i < 0) break;
        M[i] = f;
      }
    return M;
  },
  headOf: f => (f.headP ? f.headP() : f.rig ? f.rig.P[5] : f.lockP()),
});

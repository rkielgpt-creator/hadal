// ───────────────────────── from place to place: regions, the title, dying, coming back, saving ─────────────────────────
// A region's script (Regions.defs.<id>.script) may have: enter(), leave(), tick(dt, raw, I), mood(look, dt), save() → obj, load(obj).
Object.assign(G, {
  region: null,
  START: 'shoal', // where the title is set and every descent begins
  // real seconds, whatever time is doing in the game
  pause: s => new Promise(r => setTimeout(r, s * 1000)),
  // ───── the people and things of a region: openStage before its ground goes up (rooms put their creatures in as they come), setPieces after
  openStage(id) {
    this.region = id;
    this.script = Regions.get(id).script || {};
  },
  setPieces() {
    this.fresh = true;
    FX.flames.push(...World.flames);
    if (this.script.enter) this.script.enter();
  },
  clearStage() {
    if (this.script.leave) this.script.leave();
    // Leave prompts and the last line of the old shore behind.
    Story.depart();
    UI.clearWords();
    // A loaded save can replace the people without replacing the region.
    for (const L of World.live.values()) Life.clear(L.n);
    this.script = {};
    this.clearFoes();
    for (const b of this.beacons.slice()) this.removeBeacon(b);
    for (const c of this.curtains.slice()) c.remove();
    this.offers.length = this.lamps.length = this.later.length = this.fxl.length = 0;
    this.useO = this.useA = null;
    this.cine = this.rc = this.auto = this.token = this.lev = this.kb = this._near = null;
    this.cut = false;
    this.slowT = this.stop = 0;
    this.zMin = -1e9;
    this.zMax = 1e9;
    R.lev = [0, 0, 0, 0];
    R.rings.fill(0);
    FX.clear();
    FX.surf = [];
    FX.flames = [];
  },
  // ───── G.travel('parish', { node, beacon, at: { p, yaw, cam } }): the screen goes dark, one region is let go, the next put up, the hero set down
  async travel(id, o = {}) {
    if (this.moving) return false;
    this.moving = true;
    const was = this.mode;
    try {
      this.unlock();
      this.cut = true;
      UI.use(null);
      UI.fade(1, 600);
      await this.pause(0.65);
      this.mode = 'away';
      this.clearStage();
      this.openStage(id);
      const light = this.lit[o.beacon], far = light?.region === id && light.unseen; // he knows of it, and was never there
      if (light?.region === id) o.node = far ? await this.seek(id, far) : light.node;
      else o.beacon = null;
      await App.ground(id, o); // packs and floor
      this.setPieces();
      if (o.script && this.script.load) this.script.load(o.script);
      // Taking a current kindles the landing light. Dying or leaving without
      // noticing it must never put us back in a different region's coordinates.
      if (o.land || far) {
        const b = this.beacons.find(b => b.node === (o.node ?? 0));
        if (far) o.beacon = null;
        if (b) {
          b.on = b.k = 1;
          this.keep(b);
          o.beacon = b.id;
        }
      }
      const at = o.at || this.placeOf(o.beacon) || this.first();
      const wait = this.floor(at);
      if (wait) await wait;
      this.put(at);
      if (o.beacon) this.home = o.beacon;
      this.mode = 'play';
      UI.boss(null);
      UI.bars(false);
      UI.hud(this.mode === 'play');
      UI.fade(0, 1200);
      Bus.emit('region', { id });
      Snd.music('explore');
      const r = Regions.get(id);
      if (!o.quiet) UI.place(r.name, r.sub);
      return true;
    } catch (e) {
      // no way in: say so, and rather stand on the Shoal than in the dark
      console.error(`[travel] ${id}:`, e.stack || e);
      this.moving = false;
      this.mode = was;
      if (o.lastTry) {
        App.oops('The way there is closed. Tap here to start again from the last beacon.', () => location.reload());
        return false;
      }
      App.note('The way there is closed for now.');
      await this.travel(this.START, { lastTry: true, quiet: true });
      return false;
    } finally {
      this.moving = false;
    }
  },
  // stands the hero somewhere, whole again: { p: [x, y, z], yaw, cam, hp, flask }
  put(at) {
    const p = this.player,
      yaw = at.yaw || 0;
    p.reset(at.p || [at.x, 0, at.z], yaw);
    this.rc = null; // no finishing view goes along
    if (this.script.placed) this.script.placed(at);
    if (at.hp) p.hp = p.ghost = min(at.hp, p.maxHp);
    if (at.flask !== undefined) p.flask = min(at.flask, p.maxFlask);
    this.fresh = true;
    // the view starts afresh as well: nothing of how it turned and whom it watched comes along
    Object.assign(this.cam, EYE(), { fov: this.cam.fov, yaw: at.cam === undefined ? yaw : at.cam, f: [p.pos[0], p.pos[1] + 1.5, p.pos[2]] });
    return p;
  },
  // is there ground at that place? If not (a beacon far behind, in a region that decides itself) wait for it, off stage
  floor(at) {
    if (!World.ready || World.ready(at)) return null;
    this.mode = 'away';
    return World.settle(at.p, false);
  },
  // by way of the chart: from here to any beacon that burns
  async toBeacon(id) {
    const b = this.lit[id];
    if (!b || this.moving) return false;
    if (b.region !== this.region || b.unseen) return this.travel(b.region, { beacon: id });
    this.moving = true;
    this.frame(true);
    UI.fade(1, 600);
    try {
      await this.pause(0.65);
      const at = this.placeOf(id);
      const wait = this.floor(at);
      if (wait) await wait;
      this.mode = 'play';
      this.put(at);
      this.home = id;
      this.restage(false);
      Story.depart();
      UI.clearWords();
      Bus.emit('arrive', { beacon: id });
      Save.soon('arrive');
      return true;
    } catch (e) {
      console.error('[beacon]', e);
      App.note('That beacon can’t be reached just now.');
      return false;
    } finally {
      this.mode = 'play';
      this.frame(false);
      UI.fade(0, 1000);
      this.moving = false;
    }
  },
  // where a beacon gives you back
  placeOf(id) {
    const b = this.lit[id];
    if (!b) return null;
    if (b.at) return b.at;
    const y = b.yaw || 0; // a step in front of it, facing away
    return { p: [b.p[0] + sin(y) * 1.6, b.p[1], b.p[2] + cos(y) * 1.6], yaw: y, cam: y };
  },
  // ───── title, first steps, going on
  title() {
    this.mode = 'title';
    this.cut = false;
    Snd.music('title');
    UI.title(true);
    if (this.script.title) this.script.title();
    Bus.emit('title');
  },
  begin() {
    if (this.mode !== 'title') return;
    const p = this.player;
    UI.title(false);
    this.mode = 'play';
    this.t0 = this.time;
    // he knelt down here before anybody knew whose descent this would be: he has the life and the flasks of a new one
    p.hp = p.ghost = p.maxHp;
    p.flask = p.maxFlask;
    Bus.emit('begin', { fresh: true });
    Bus.emit('region', { id: this.region });
    if (this.script.open) this.script.open();
  },
  // a kept descent has been read back in: go on exactly there, or from the last beacon
  async resume() {
    const o = this.held || {};
    this.held = null;
    this.t0 = this.time - Save.secs;
    UI.title(false);
    this.mode = 'away';
    if (World.regrowing) await World.regrowing;
    const target = (!o.at && this.lit[this.home]?.region) || o.region || this.START;
    if (target !== this.region) await this.travel(target, { at: o.at, beacon: this.home, script: o.script, quiet: true });
    else {
      this.clearStage();
      this.openStage(this.region);
      this.setPieces();
      if (o.script && this.script.load) this.script.load(o.script);
      const at = o.at || this.placeOf(this.home) || this.first();
      const wait = this.floor(at);
      if (wait) await wait;
      this.put(at);
      this.mode = 'play';
      UI.bars(false);
      UI.hud(true);
      Snd.music('explore'); // which score that is depends on the place
      UI.fade(0, 1400);
      Bus.emit('region', { id: this.region });
    }
    Bus.emit('begin', { fresh: false });
    if (this.script.resumed) this.script.resumed();
  },
  first() {
    return this.script.start ? this.script.start() : World.start();
  },
  // ───── dying
  onDeath() {
    this.deaths++;
    this.easy = max(0.5, this.easy * 0.84);
    this.unlock();
    this.cut = false;
    Snd.music('hush');
    Bus.emit('death', { deaths: this.deaths });
    const w = (this.wakes = { from: this.time + 2.3, go: false });
    this.after(1.5, () => {
      UI.died();
      Snd.play('drown', {});
    });
    w.fade = () => UI.fade(1, 700);
    w.back = () => (UI.risen(), this.respawn());
    this.after(5.4, w.fade);
    this.after(6.3, w.back);
  },
  // whoever has read it, or has read it before, need not wait: any tap or button takes him back
  hurry() {
    const w = this.wakes;
    if (!w || w.go || !this.player.dead || this.mode !== 'play' || this.time < w.from) return;
    w.go = true;
    this.later = this.later.filter(l => l.f !== w.fade && l.f !== w.back);
    UI.fade(1, 320);
    this.after(0.36, w.back);
  },
  async respawn() {
    const h = this.lit[this.home];
    this.wakes = null;
    this.later.length = 0;
    this.cine = this.rc = this.auto = null;
    if (this.bossF) this.bossDone(this.bossF);
    this.fell = {};
    if (h && h.region !== this.region) return this.travel(h.region, { beacon: this.home, quiet: true }).then(() => Bus.emit('respawn', {}));
    const at = this.placeOf(this.home) || this.first();
    const wait = this.floor(at);
    if (wait) await wait; // and only then: the return must not be spread over two frames for nothing
    this.put(at);
    FX.clear();
    this.restage(true);
    if (this.script.again) this.script.again();
    this.cut = false;
    this.mode = 'play';
    UI.boss(null);
    UI.bars(false);
    UI.hud(true);
    Snd.music('explore'); // which score that is depends on the place
    UI.fade(0, 900);
    Bus.emit('respawn', {});
  },
  // ───── the end, and back to the title
  finish() {
    this.mode = 'end';
    this.cut = true;
    UI.end({ time: this.time - this.t0, deaths: this.deaths });
  },
  // everything as on the first day (the save calls this for a new descent)
  clean() {
    Object.assign(this, { fell: {}, slain: {}, lit: {}, home: null, did: {}, deaths: 0, kills: 0, easy: 1, held: null });
    UI.reset();
    const id = this.region;
    if (!id) return;
    this.clearStage();
    this.openStage(id);
    this.setPieces();
  },
  // back to the title. Tapped twice, he leaves once
  restart() {
    return (this.leaving = this.leaving || this.toTitle().finally(() => (this.leaving = null)));
  },
  async toTitle() {
    UI.fade(1, 500);
    await this.pause(0.6);
    if (Save.live >= 0) await Save.leave('restart');
    Bus.emit('restart');
    UI.boss(null);
    UI.bars(false);
    if (this.region !== this.START) {
      this.mode = 'away';
      this.clearStage();
      this.openStage(this.START);
      await App.ground(this.START, {});
    }
    this.clean();
    this.title();
    UI.fade(0, 800);
  },
  // is this moment one to come back to exactly, or only by way of the beacon?
  still() {
    return this.mode === 'play' && !this.moving && !this.player.dead && !this.cut && !this.bossF && !(this.script.busy && this.script.busy());
  },
});
{
  const r2 = v => round(v * 100) / 100;
  Save.part('game', {
    order: -10,
    save() {
      const p = G.player,
        on = ((p.aloft || p.climb || p.cast.flying) && p.safe) || p.pos; // nobody wakes in the air
      return {
        region: G.region,
        home: G.home,
        lit: G.lit,
        fell: G.fell,
        slain: G.slain,
        did: G.did,
        shown: UI.shown,
        deaths: G.deaths,
        kills: G.kills,
        easy: r2(G.easy),
        script: G.script.save ? G.script.save() : null,
        at: G.still() ? { p: on.map(r2), yaw: r2(p.yaw), cam: r2(G.cam.yaw), hp: Math.ceil(p.hp), flask: p.flask } : null,
      };
    },
    load(o) {
      Object.assign(G, {
        home: o.home,
        lit: o.lit || {},
        fell: (o.at && o.fell) || {},
        slain: o.slain || {},
        did: o.did || {},
        deaths: o.deaths || 0,
        kills: o.kills || 0,
        easy: o.easy || 1,
      });
      UI.reset();
      UI.shown = o.shown || {};
      G.held = { region: o.region, at: o.at, script: o.script }; // G.resume() puts it on the stage
    },
    fresh() {
      G.clean();
    },
    card() {
      const b = G.lit[G.home],
        r = Regions.defs[G.region] || {};
      const d = World.node && Rooms.defs[World.node.tpl];
      return { place: (d && d.name) || (G.script.place && G.script.place()) || (b && b.name) || r.sub || r.name, region: G.region, deaths: G.deaths };
    },
  });
}

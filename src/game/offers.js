// ───────────────────────── what can be done here: beacons, doors, talk, things to pick up ─────────────────────────
const BEAM_NEAR = [0.75, 0.38, 0.12],
  BEAM_FAR = [0.22, 0.11, 0.035],
  BEAM_P = [0, 0, 0],
  BEAM_Q = [0, 0, 0, 1],
  BEAM_T = qaxis(1, 0, 0, PI / 2 - 0.03);
Object.assign(G, {
  offers: [],
  beacons: [],
  lit: {}, // beacons that burn, by name: { region, p, yaw, name, node }
  home: null, // name of the beacon the sea gives you back to
  // offer({ p, r: 2.5, text: 'Read' or () => text or null, run() {}, near(p) {}, over: 0 }) shows a prompt while the player stands there, out of danger.
  // over: wins against others in reach. Hands back { remove() }
  offer(o) {
    o.r = o.r || 2.5;
    o.remove = () => listDrop(this.offers, o);
    this.offers.push(o);
    return o;
  },
  stepOffers() {
    if (Scenes.asks) return void ((this.useO = Scenes.asks), UI.use((this.useA = Scenes.asks.text)));
    const p = this.player;
    let best = null,
      text = null,
      bs = 1e9;
    // A roll or a swing beside a beacon does not take the words away and put them back again. What is asked for in the middle of one is done after it (use)
    const idle = p.state === 'move',
      brief = !idle && !p.held && ((p.clip && p.clip.atk && !p.clip.ripo) || /^(roll|back|flare|hit|landH)$/.test(p.state));
    if (!this.cut && !p.dead && (idle || brief) && !Toll.on)
      for (const o of this.offers) {
        if (this.combat && !(o.calm && o.calm())) continue; // calm(): may be taken with foes in sight
        const d = dist2(o.p, p.pos);
        if (o.near ? !o.near(p) : d > o.r || abs((o.p[1] || 0) - p.pos[1]) > 2.6) continue;
        const s = d - (o.over || 0) * 100;
        if (s >= bs) continue;
        const t = typeof o.text === 'function' ? o.text(o) : o.text;
        if (!t) continue;
        bs = s;
        best = o;
        text = t;
      }
    this.useO = best;
    this.useA = text;
    UI.use(text);
    const w = this.wish;
    if (w && (idle || this.time - w.t > 1.2)) {
      this.wish = null;
      if (idle && w.o === best) this.use();
    }
  },
  use() {
    const o = this.useO;
    if (!o || !this.useA) return;
    if (o === Scenes.asks) return o.run();
    if (this.player.state !== 'move') return void (this.wish = { o, t: this.time });
    if (!Snd.answers(this.useA)) Snd.play('ui', { v: 0.5 });
    if (o.p && o.face !== false && dist2(o.p, this.player.pos) > 0.3) this.player.turnTowards(yawOf(this.player.pos, o.p), 0.5);
    o.run(o);
  },
  // ───── beacons. addBeacon({ id, p, yaw, name, node, s }) puts one anywhere. s: the piece of scenery that is its lamp, if the level has one;
  // otherwise the common beacon is stood there. at: where the player comes back to, [x, y, z, yaw]
  addBeacon(o) {
    const b = { yaw: 0, name: '', h: 1.66, ...o };
    b.on = this.lit[b.id] ? 1 : 0;
    b.k = b.on;
    if (b.s) b.s.em = 0;
    else if (Assets.all.hearth) b.act = { mesh: Assets.all.hearth, m: m4trs(b.p, qaxis(0, 1, 0, b.yaw)), em: 0 };
    b.beam = [0, 1].map(() => {
      const s = { k: 2, m: m4(), r0: 0.26, r1: 2.6, h: 17, c: [0.85, 0.5, 0.2], t: 0, keep: true, a: 0 };
      FX.surf.push(s);
      return s;
    });
    b.offer = this.offer({
      p: b.p,
      text: () => (!b.on ? 'Light the beacon' : UI.beacon || this.weary() ? 'Rest at the beacon' : null),
      run: () => {
        this.kb = b;
        if (b.on) this.rest(b);
        else this.player.start('kindle', 9);
      },
    });
    this.beacons.push(b);
    return b;
  },
  removeBeacon(b) {
    listDrop(this.beacons, b);
    b.offer.remove();
    FX.surf = FX.surf.filter(s => !b.beam.includes(s));
    if (b.s) b.s.em = 0;
  },
  weary() {
    const p = this.player;
    return p.hp < p.maxHp || p.flask < p.maxFlask;
  },
  stepBeacons(dt) {
    for (const b of this.beacons) {
      b.k = damp(b.k, b.on, 1.8, dt);
      const em = b.k * 1.7 * (1 + 0.05 * n1(this.time * 6));
      if (b.s) b.s.em = em;
      if (b.act) b.act.em = em;
      for (let i = 0; i < b.beam.length; i++) {
        const s = b.beam[i];
        s.a = b.k * 0.2;
        if (b.k < 1e-3 && s.m) continue; // no light, no beam
        BEAM_P[0] = b.p[0];
        BEAM_P[1] = b.p[1] + b.h;
        BEAM_P[2] = b.p[2];
        s.m = m4trsTo(s.own_ || (s.own_ = m4()), BEAM_P, qmulTo(BEAM_Q, qaxisTo(BEAM_Q, 0, 1, 0, this.time * 0.5 + b.p[2] + i * PI), BEAM_T));
      }
      if (b.k > 0.02) {
        // its glow, and the wide one that turns: two that are written over
        const g = b.glow_ || (b.glow_ = [{ p: [0, 0, 0], s: 0, c: [0, 0, 0] }, { p: [0, 0, 0], s: 0, c: [0, 0, 0], t: 6, r: 0 }]);
        for (let i = 0; i < 2; i++) {
          vcopy(g[i].p, b.p)[1] += b.h;
          g[i].s = (i ? 2.6 : 1.5) * b.k;
          vmulTo(g[i].c, i ? BEAM_FAR : BEAM_NEAR, b.k);
        }
        g[1].r = this.time * 0.5 + b.p[2];
        FX.glows.push(g[0], g[1]);
      }
    }
  },
  // the hero's kindling move calls this as the light catches
  kindle(b) {
    if (!b || b.on) return;
    b.on = 1;
    this.keep(b);
    const c = [b.p[0], b.p[1] + b.h, b.p[2]];
    FX.flash(c, 5, [3, 1.5, 0.5], 0.7);
    FX.dome(c, 6, [1.6, 0.8, 0.25], 0.9);
    FX.embers(c, 50, 3);
    Snd.play('kindle', { p: b.p });
    this.shake(0.25);
    UI.banner('Beacon lit', 2.6, 1);
    this.mend();
    this.did.kindle = 1;
    Bus.emit('kindle', { beacon: b });
  },
  // from now on this is where you come back to
  keep(b) {
    this.home = b.id;
    this.lit[b.id] = { region: this.region, p: b.p.map(v => round(v * 100) / 100), yaw: b.yaw, name: b.name, at: b.at || null, node: b.node ?? null };
    for (const id in this.lit) if (this.lit[id].unseen && this.lit[id].region === this.region && this.lit[id].unseen === World.nodes[b.node]?.tpl) delete this.lit[id]; // now he has been there (Outset)
  },
  mend() {
    const p = this.player;
    p.healT = p.maxHp - p.hp;
    p.flask = p.maxFlask;
    UI.healPulse();
  },
  rest(b) {
    this.keep(b);
    Snd.play('kindle', { p: b.p, v: 0.5 });
    FX.embers([b.p[0], b.p[1] + b.h, b.p[2]], 24, 2);
    this.mend();
    // whoever fell and can return does so in the blink of an eye
    if (this.spots.some(s => !s.o.once)) {
      this.cut = true;
      UI.fade(1, 260);
      this.after(0.32, () => {
        this.restage(false);
        this.cut = !!(UI.by || this.moving);
        UI.fade(0, 700);
      });
    }
    Bus.emit('rest', { beacon: b });
    if (UI.beacon) UI.beacon(b);
  },
});

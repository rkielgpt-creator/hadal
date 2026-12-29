// ───────────────────────── in the dark he goes by his ears ─────────────────────────
// With the lantern covered (src/game/dark.js) most of what he has to know is heard. What the creatures make of him: KINDWary when something has caught the ear of one, KINDSeek
// while it looks for him, KINDQuit when it lets it be (tools/sound/recipes/suspects.mjs; one without such sounds borrows them with its voice). What it is to be looked for: the blood
// in his ears, louder and faster the more somebody suspects him, and his breath, held while one of them listens close by. And the deep comes nearer: everything carries further, small
// things stir more often, and wild jellyfish can be found by their hum.
const EAR = {
  wonders: 0.4, // seconds it has wondered before it says so
  sure: 0.8, // but if it will be sure of him within so many more, it keeps its breath for the cry
  lost: 1.1, // seconds, if it has just lost him in a fight
  seeks: [2, 4.2], // seconds from one of the sounds it makes as it looks to the next
  takes: 1.8, // seconds that one of them takes: it lets itself finish
  far: 22, // metres: beyond that none of it is heard
  dark: 0.45, // how much further everything carries when it is dark
  near: 9, // metres: for one so near he holds his breath
  holds: [7, 5], // seconds he can hold it, and until he can again
};

Object.assign(Snd, {
  minds: new WeakMap(), // foe → { S: its state, up: how fast it grows surer, was, t: seconds until it says something, said }
  peril: 0, // how near somebody is to finding him
  held_: 0, // seconds he has held his breath, or below nothing, until he can again
  suspects(dt) {
    const p = typeof G !== 'undefined' && G.player,
      on = p && p.body && G.mode === 'play' && !p.dead && typeof Dark !== 'undefined',
      dark = on ? Dark.k * (0.5 + 0.5 * Dark.used) : 0;
    this.ears = 1 + EAR.dark * dark;
    if (!on) return void (this.peril = 0);
    if (dark > 0.05 && !this.eased) this.warm('dazzle', 'ambush');
    this.eased = dark > 0.05;
    let most = 0,
      close = false;
    for (const f of G.foes) {
      const m = f.mind;
      if (!m || f.keeper || f.dormant || f.gone) continue;
      let q = this.minds.get(f);
      if (!q) this.minds.set(f, (q = { S: f.state, up: 0, was: m.alert, t: 9, said: false, last: -9 }));
      const S = f.state,
        d = Math.hypot(f.pos[0] - p.pos[0], f.pos[2] - p.pos[2]);
      if (S !== q.S) {
        if (S === 'wary') (q.t = q.S === 'fight' ? EAR.lost : EAR.wonders), (q.said = false), (q.up = 0);
        else if (S === 'calm' && q.S === 'wary' && q.said && d < EAR.far) this.after(Math.max(0, q.last + EAR.takes - this.now()), () => !f.dead && f.state === 'calm' && this.wonders(f, 'Quit'));
        q.S = S;
      }
      if (dt > 0) q.up += ((m.alert - q.was) / dt - q.up) * Math.min(1, dt * 8);
      q.was = m.alert;
      if (S !== 'wary' || f.dead) continue;
      if ((q.t -= dt) < 0 && d < EAR.far) {
        q.t = EAR.seeks[0] + Math.random() * (EAR.seeks[1] - EAR.seeks[0]);
        if (!q.said) {
          q.said = true;
          if (m.alert + EAR.sure * q.up < 1) this.wonders(f, 'Wary'), (q.last = this.now());
        } else if (m.hunt && m.hunt.t > EAR.takes) this.wonders(f, 'Seek'), (q.last = this.now());
      }
      most = Math.max(most, Math.min(1, Math.max(0, (17 - d) / 11)) * Math.max(m.alert || 0, m.hunt ? 0.5 : 0));
      close = close || (q.said && d < EAR.near);
    }
    this.peril += (most - this.peril) * (1 - Math.exp(-dt * (most > this.peril ? 3 : 0.7)));
    this.holds(dt, p, close);
    // when there is little life left in him it is his heart that is heard (src/game/senses.js)
    if (dark > 0.3 && !(p.hp < 0.3 * p.maxHp)) this.run('blood', 'blood', p.pos, dark * (0.25 + 0.75 * this.peril), 0.86 + 0.52 * this.peril);
    if (dark > 0.2) this.jellies();
  },
  // which of them has it, and in what pitch
  wonders(f, what) {
    const own = this.kind(f),
      who = [own, f.throat, this.has(own + 'Hurt') ? '' : this.lent(f)].find(k => k && this.has(k + what));
    if (!who) return;
    const r = f.note || (who === 'hollow' && f.k ? 1.06 - (f.k - 1) * 2.2 : 1);
    this.play(who + what, { p: f.pos, r: r * (0.95 + Math.random() * 0.1) * (who === own ? 1 : 0.88 + 0.24 * ((((f.seed || 0) * 7.31) % 1) + 1) % 1) });
  },
  // Standing or creeping under his cape he holds his breath while somebody listens, if he has any to hold; and lets it go when that one has gone, or when he must
  holds(dt, p, close) {
    if (this.held_ < 0) return void (this.held_ = Math.min(0, this.held_ + dt));
    const may = close && Dark.on && p.sp < 3 && p.state === 'move';
    if (!this.held_) {
      if (!may || this.wind.top > 0.5 || this.now() < this.shout + 1) return;
      this.held_ = 1e-3;
      return void this.play('breathHeld');
    }
    this.held_ += dt;
    if (this.held_ < 1.2 ? Dark.on && p.hurtT <= 0.4 : may && this.held_ < EAR.holds[0]) return;
    this.held_ = -EAR.holds[1];
    if (Dark.on && p.hurtT <= 0.4) this.play('breathFree');
  },
  jellies() {
    if (typeof Wild === 'undefined') return;
    let n = this.lean ? 1 : 2;
    for (const b of Wild.all) {
      if (!b.out || !n) continue;
      let one = null,
        d = 14;
      for (const j of b.list) {
        const k = j.gone || j.open < 0.15 ? 99 : Math.hypot(j.p[0] - this.pos[0], j.p[2] - this.pos[2]);
        if (k < d) (d = k), (one = j);
      }
      if (one) n--, this.run(b, 'jellyHum', one.p, Math.min(1, one.open) * (one.state === 'flee' ? 1.3 : 0.9));
    }
  },
});

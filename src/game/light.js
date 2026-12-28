// ───────────────────────── lamps, air and great shadows ─────────────────────────
Object.assign(G, {
  lamps: [], // steady lights a room puts down: { p, c, r, v }. addLamp hands back { remove() }
  air: {}, // the look wanted at this moment
  fresh: true, // the next picture jumps to it: nobody saw the last one
  addLamp(o) {
    const l = { r: 7, v: 0.8, ...o };
    l.remove = () => listDrop(this.lamps, l);
    this.lamps.push(l);
    return l;
  },
  // the renderer takes eight: the lantern, flashes, keepers, beacons, creatures near by, then lamps and flames
  lights(dt) {
    const p = this.player,
      b = p.body,
      L = [];
    // the light that runs out over new ground leaves the lantern with a swell
    const F = R.front, sent = F && F.gold && F.dir > 0 ? smooth(0, 0.15, F.age) * exp(-2.4 * F.age) : 0,
      fl = b.lampOn * b.flick,
      k = 1 + (p.flareK || 0) * 0.9 + sent * 1.6;
    L.push({
      p: vadd(b.flame, [0, 0.02, 0]),
      c: [3.0 * fl * k * 0.82, 1.42 * fl * k * 0.82, 0.48 * fl * k * 0.82],
      r: 8.5 + (p.flareK || 0) * 1.2,
      v: 1,
    });
    FX.glows.push({ p: b.flame, s: 0.34 * (1 + (p.flareK || 0) * 0.5 + sent * 1.2), c: vmul([0.62, 0.28, 0.08], fl) });
    const eye = b.rig.attach(5, [0, 1.75, 0.16]);
    if (p.lampK > 0.1) FX.glows.push({ p: eye, s: 0.09, c: vmul([0.5, 0.22, 0.05], p.lampK) });
    for (const f of this.fxl) {
      f.t -= dt;
      const q = sat(f.t / f.l);
      L.push({ p: f.p, c: vmul(f.c, q * q), r: f.r, v: 0.8 });
    }
    if (this.fxl.length) this.fxl = this.fxl.filter(f => f.t > 0);
    const shows = f => f.lights && !f.dormant && !f.gone && !f.far;
    for (const f of this.foes) if (f.keeper && shows(f)) f.lights(L);
    for (const q of this.beacons)
      if (q.k > 0.01 && dist2(q.p, p.pos) < 34) L.push({ p: [q.p[0], q.p[1] + q.h, q.p[2]], c: [4.4 * q.k, 2.2 * q.k, 0.8 * q.k], r: 11, v: 1 });
    for (const f of this.foes) if (!f.keeper && shows(f) && dist2(f.pos, p.pos) < 12) f.lights(L);
    Wild.lights(L);
    Dark.lights(L);
    if (!this._near || (this._nt -= dt) < 0) {
      this._nt = 0.4;
      const near = (l, r) =>
        l
          .map(f => [dist2(f.p, p.pos), f])
          .filter(a => a[0] < r)
          .sort((a, b) => a[0] - b[0]);
      this._near = near(
        World.flames.filter(f => f.bowl),
        15,
      ).slice(0, 2);
      this._lamp = near(this.lamps, 22).slice(0, 4);
    }
    for (const [, l] of this._lamp) if (L.length < 8) L.push(l);
    for (const [, f] of this._near)
      if (L.length < 8)
        L.push({
          p: [f.p[0], f.p[1] + 0.25, f.p[2]],
          c: vmul(f.col || [0.35, 1.5, 1.65], (0.62 + 0.1 * n1(this.time * 7 + f.p[2])) * Impact.flame(f.p) * R.stood(f.p)),
          r: 5.5,
          v: 0.8,
        });
    R.lights = L.slice(0, 8);
  },
  // the region's look, or the room's where it differs, then what the script makes of it at this moment. The renderer walks there
  atmos(dt) {
    const l = this.air,
      base = (Regions.defs[this.region] || {}).look || {},
      room = (World.node && Rooms.defs[World.node.tpl] && Rooms.defs[World.node.tpl].look) || {},
      wide = (this.wide() && base.wide) || {}; // where a region begins with ground made by hand, open country has a light of its own
    for (const k in LOOK) l[k] = room[k] !== undefined ? room[k] : wide[k] !== undefined ? wide[k] : base[k] !== undefined ? base[k] : LOOK[k];
    l.airC = room.airC || wide.airC || base.airC || null;
    if (this.script.mood) this.script.mood(l, dt);
    Dark.air(l);
    this.lofty(l);
    R.setAir(l, dt, this.fresh, this.script.pace);
    this.fresh = false;
    this.mirror();
    if (this.lev) {
      const l = this.lev;
      l.t += dt;
      l.x -= cos(l.h) * l.s * dt;
      l.z -= sin(l.h) * l.s * dt;
      R.lev = [l.x, l.z, l.h, l.k * smooth(0, 3, l.t)];
      if (l.t > l.d) {
        this.lev = null;
        R.lev = [0, 0, 0, 0];
      }
    }
    R.hurt = this.hurtK = damp(this.hurtK, this.player.hp < 25 && !this.player.dead ? 0.35 : 0, 3, dt);
  },
  // The water thins with height. Low ground is close and murky, and whoever climbs sees the country open: black shapes, lamps along the roads, the mist lying in the
  // hollows below. look.high: what is left of the fog up there; Country only, where there is something to see
  wide: () => !!World.realm && World.realm.v === 2 && !(World.node && World.node.kind === 'base'),
  lofty(l) {
    const high = this.wide(), up = high ? World.aloft(this.player.pos) : 0, look = (Regions.defs[this.region] || {}).look || {};
    this.up = up;
    // the haze at the horizon stays as bright as it was: before it things far off are black
    l.mist = [l.mist[0] * (high ? lerp(1.06, look.high || 0.42, up) : 1), l.mist[1] * (1 - 0.5 * up), l.mist[2], up];
  },
  // wet and polished things reflect the air around them; that small picture is made again once the air has changed enough
  mirror() {
    // looked at in place every frame; the list is only made when the air has changed
    const was = this._air,
      n = R.LC.length + R.fogA.length + R.fogB.length + R.ambU.length;
    let d = was ? 0 : 1;
    if (was)
      for (let k = 0, i = 0; k < 4; k++) {
        const now = k === 0 ? R.LC : k === 1 ? R.fogA : k === 2 ? R.fogB : R.ambU;
        for (let j = 0; j < now.length; j++, i++) d += abs(now[j] - was[i]) / (abs(now[j]) + abs(was[i]) + 0.01) / n;
      }
    if (d < 0.06) return;
    this._air = [...R.LC, ...R.fogA, ...R.fogB, ...R.ambU];
    R.updateEnv();
  },
  // something vast swims over, its shadow crossing the ground
  leviathan(x, z, h, k = 1, s = 7, d = 22) {
    this.lev = { x, z, h, k, s, d, t: 0 };
    Snd.play('leviathan', {});
  },
});

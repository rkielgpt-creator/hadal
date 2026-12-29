// ───────────────────────── lamps, air and great shadows ─────────────────────────
const SINKS = 3.6; // metres for each bell that has stopped
const WITCHLIGHT = [0.35, 1.5, 1.65]; // of a flame in a bowl that has no colour of its own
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
      L = this.L_ || (this.L_ = []);
    L.length = 0;
    // the light that runs out over new ground leaves the lantern with a swell
    const F = R.front, sent = F && F.gold && F.dir > 0 ? smooth(0, 0.15, F.age) * exp(-2.4 * F.age) : 0,
      fl = b.lampOn * b.flick,
      k = 1 + (p.flareK || 0) * 0.9 + sent * 1.6;
    const own = this.own_ || (this.own_ = { p: [0, 0, 0], c: [0, 0, 0], r: 0, v: 1 });
    vcopy(own.p, b.flame);
    own.p[1] += 0.02;
    own.c[0] = 3.0 * fl * k * 0.82;
    own.c[1] = 1.42 * fl * k * 0.82;
    own.c[2] = 0.48 * fl * k * 0.82;
    own.r = 11 + (p.flareK || 0) * 1.2;
    L.push(own);
    Scenes.lights(L);
    FX.glows.push({ p: b.flame, s: 0.34 * (1 + (p.flareK || 0) * 0.5 + sent * 1.2), c: vmul([0.62, 0.28, 0.08], fl) });
    const eye = b.rig.attach(5, [0, 1.75, 0.16]);
    if (p.lampK > 0.1) FX.glows.push({ p: eye, s: 0.09, c: vmul([0.5, 0.22, 0.05], p.lampK) });
    for (const f of this.fxl) {
      f.t -= dt;
      const q = sat(f.t / f.l);
      L.push({ p: f.p, c: vmul(f.c, q * q), r: f.r, v: 0.8 });
    }
    if (this.fxl.length) this.fxl = this.fxl.filter(f => f.t > 0);
    const shows = f => f.lights && !f.dormant && !f.gone && !f.far && !f.within; // (within: shut up in something, and not once updated yet)
    for (const f of this.foes) if (f.keeper && shows(f)) this.shine(f, L);
    for (const q of this.beacons)
      if (q.k > 0.01 && dist2(q.p, p.pos) < 34) {
        const l = q.lit_ || (q.lit_ = { p: [0, 0, 0], c: [0, 0, 0], r: 11, v: 1 });
        vcopy(l.p, q.p);
        l.p[1] += q.h;
        l.c[0] = 4.4 * q.k;
        l.c[1] = 2.2 * q.k;
        l.c[2] = 0.8 * q.k;
        L.push(l);
      }
    for (const f of this.foes) if (!f.keeper && shows(f) && dist2(f.pos, p.pos) < 12) this.shine(f, L);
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
    for (const q of this._lamp) if (L.length < 8) L.push(q[1]);
    for (const q of this._near)
      if (L.length < 8) {
        const f = q[1],
          l = f.lit_ || (f.lit_ = { p: [0, 0, 0], c: [0, 0, 0], r: 5.5, v: 0.8 });
        vcopy(l.p, f.p);
        l.p[1] += 0.25;
        vmulTo(l.c, f.col || WITCHLIGHT, (0.62 + 0.1 * n1(this.time * 7 + f.p[2])) * Impact.flame(f.p) * R.stood(f.p));
        L.push(l);
      }
    R.lights = L.slice(0, 8);
    this.halos();
  },
  // one creature whose light breaks goes without it; the others keep theirs
  shine(f, L) {
    const n = L.length;
    try {
      f.lights(L);
    } catch (e) {
      L.length = n;
      f.lights = null;
      App.fault('light of ' + (f.spot ? f.spot.id : f.name), e);
    }
  },
  // The water behind whoever is alive is lit a little, so that he and they stand out from what is behind them, in every light. Nobody who lies in wait is given away
  halos() {
    const H = R.halo, p = this.player, dark = 1 - 0.75 * Dark.k, l = 0.3 * R.fogB[0] + 0.6 * R.fogB[1] + 0.1 * R.fogB[2] + 0.25 * R.low[1], k = (0.03 + 0.09 * l) / max(l, 0.02);
    let n = 0;
    const put = (q, v) => {
      if (v < 0.03 || n > 6) return;
      H[n * 4] = q[0];
      H[n * 4 + 1] = q[1];
      H[n * 4 + 2] = q[2];
      H[n++ * 4 + 3] = v;
    };
    for (let i = 0; i < 3; i++) R.haloC[i] = (R.fogB[i] + R.low[i] * 0.25) * k * dark;
    put([p.pos[0], p.pos[1] + 1.1, p.pos[2]], p.dead ? 0 : 0.6);
    for (const f of this.foes) {
      if (f.dead || f.dormant || f.gone || f.far || f.hidden) continue;
      const d = dist2(f.pos, p.pos);
      if (d < 28) put(f.core ? f.core() : [f.pos[0], f.pos[1] + 1.1, f.pos[2]], smooth(28, 20, d) * (1 - sat(f.disv || 0)));
    }
    R.haloN = n;
  },
  // the region's look, or the room's where it differs, then what the script makes of it at this moment. The renderer walks there
  atmos(dt) {
    const l = this.air,
      room = (World.node && Rooms.defs[World.node.tpl] && Rooms.defs[World.node.tpl].look) || {},
      land = (this.landAir = Clime.air(this.region, this.wide())); // the region's, or that of the landscape he stands in (world/climes.js)
    for (const k in LOOK) l[k] = room[k] !== undefined ? room[k] : land[k];
    l.airC = room.airC || land.airC || null;
    if (this.script.mood) this.script.mood(l, dt);
    Scenes.mood(l);
    Dark.air(l);
    this.lofty(l);
    R.setAir(l, dt, this.fresh, this.script.pace);
    this.tide(dt);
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
    const high = this.wide(), up = high ? World.aloft(this.player.pos) : 0, look = this.landAir || {};
    this.up = up;
    // the haze at the horizon stays as bright as it was: before it things far off are black
    // G.murk: something has called the fog (the Wether). It lifts by itself
    const thick = 1 + (this.murk = max(0, (this.murk || 0) - this.raw * 0.5));
    l.mist = [l.mist[0] * thick * (high ? lerp(1.06, look.high || 0.42, up) : 1), l.mist[1] * thick * (1 - 0.5 * up), l.mist[2], up];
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
  // Every bell held up a piece of the sea. With each that has stopped it hangs lower, for the rest of the descent. While a scene shows it sinking, that scene says how fast
  tide(dt) {
    const to = 44 - SINKS * Story.flag('bells');
    R.seaY = this.fresh || !(R.seaY > 0) ? to : damp(R.seaY, to, this.sinking || 0.35, dt);
  },
  // something vast swims over, its shadow crossing the ground
  leviathan(x, z, h, k = 1, s = 7, d = 22) {
    this.lev = { x, z, h, k, s, d, t: 0 };
    Snd.play('leviathan', {});
  },
});

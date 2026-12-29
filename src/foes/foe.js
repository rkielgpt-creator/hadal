// ───────────────────────── creatures ─────────────────────────
class Foe {
  constructor(o) {
    Object.assign(
      this,
      {
        hp: 100,
        maxHp: 100,
        stance: 0,
        stanceMax: 60,
        r: 0.4,
        ripR: 1.45,
        yaw: PI,
        state: 'idle',
        st: 0,
        open: 0,
        dead: false,
        dormant: false,
        blood: [0.1, 0.85, 0.8],
        hitT: 0,
        ghost: 0,
        seen: 0,
        name: '',
        cool: 1,
        disv: 0,
      },
      o,
    );
    if (this.heft === undefined) this.heft = this.r > 0.6 ? 1 : 0; // 0 comes to the hero when hauled on the chain, 1 brings the hero to it
    // coup: how the hero ends it when it stands open, if that is not simply a matter of its size. { by: 'ripo' | 'ripoS' (up from below) | 'ripoB' (he leaps) |
    // 'ripoD' (down into something low), far: how far his feet are from vital() as the blade goes in, near: how near to it his fist may come,
    // still: it cannot be turned to face him, so he goes to where its heart is, eye: how far off it is watched from }
    this.lost = {}; // parts that have been cut from it, by id
    this.pos = [o.x, World.height(o.x, o.z, o.y === undefined ? World.land(o.x, o.z) : o.y), o.z];
    this.home = { x: o.x, y: this.pos[1], z: o.z, yaw: this.yaw };
    this.v = [0, 0];
  }
  // where the finishing blow goes in
  vital() {
    return this.core();
  }
  // a part of it has just come off (see docs/WOUNDS.md)
  onLose(part, h) {}
  // the hero's anchor has bitten: may answer 'come' (it is pulled), 'go' (he is) or 'slip'
  onHook(h) {}
  // every frame while it is pulled along. o: {dir, speed, t}. The hero moves `pos`; the creature only has to look it
  onHaul(dt, o) {}
  // shouldered by the hero. o: {dir, by}
  onShove(o) {}
  // (its prey is the hero, or for a while some creature it cannot bear: Feud in kit_wits.js)
  dist() {
    const p = this.prey || G.player;
    return off3(this.pos, p.pos) - this.r - p.r;
  }
  // can its blows get to somebody at q: not through a floor, and not much higher than it is itself
  reaches(q) {
    const dy = q[1] - this.pos[1];
    return abs(dy) < 1.9 || (dy < 2.6 + 3.2 * (this.tall || 0) && dy > -2.8 && !World.apart(this.pos, q));
  }
  ang() {
    return wrapA(yawOf(this.pos, (this.prey || G.player).pos) - this.yaw);
  }
  face(k, dt) {
    this.yaw = dampA(this.yaw, yawOf(this.pos, G.player.pos), k, dt);
  }
  go(vx, vz, dt) {
    this.v[0] = damp(this.v[0], vx, 6, dt);
    this.v[1] = damp(this.v[1], vz, 6, dt);
    let [x, z] = World.collide(this.pos[0] + this.v[0] * dt, this.pos[2] + this.v[1] * dt, this.r, this.zMin, this.zMax, this.pos[1], this.airs ? 2 : false);
    for (const f of G.foes)
      if (f !== this && !f.dead && !f.dormant && abs(f.pos[1] - this.pos[1]) < 2.4) {
        const dx = x - f.pos[0],
          dz = z - f.pos[2],
          d = hyp(dx, dz),
          m = f.r + this.r;
        if (d < m && d > 1e-4) {
          const k = min(m - d, 2.5 * dt) / d; // eased apart, never snapped
          x += dx * k;
          z += dz * k;
        }
      }
    [x, z] = this.below(x, z, dt);
    this.pos[0] = x;
    this.pos[2] = z;
    this.onFloor(x, z, dt);
  }
  // who hangs on a ladder over it keeps his place at its foot, or it would run about right under him and never get to strike
  below(x, z, dt) {
    const p = G.player;
    if (!p.climb || p.dead || abs(p.pos[1] - this.pos[1] - 1) > 1.8) return [x, z];
    const dx = x - p.pos[0],
      dz = z - p.pos[2],
      d = hyp(dx, dz),
      m = p.r + this.r;
    if (d >= m || d < 1e-4) return [x, z];
    const k = min(m - d, 5 * dt) / d;
    return [x + dx * k, z + dz * k];
  }
  // ───── the floor under it, or the way down to it (docs/LEVELS.md). airs: { v: how fast it goes up, top: from how high it came, leap: it wanted to }
  onFloor(x, z, dt) {
    const y = this.pos[1],
      g = World.height(x, z, y);
    let a = this.airs;
    if (!a) {
      if (y - g < 0.95) return void (this.pos[1] = damp(y, g, g - y > 0.1 ? 24 : 10, dt)); // a leap up a slope does not take it through the slope
      a = this.airs = { v: 0, top: y, leap: false };
      if (this.losesFloor()) return;
    }
    a.v = max(-20, a.v - 15 * dt);
    this.pos[1] = max(g, y + a.v * dt);
    a.top = max(a.top, this.pos[1]);
    if (this.pos[1] < -0.2 && World.gulf(x, z, World.land(x, z))) return this.sinks();
    if (this.pos[1] > g + 1e-3) return;
    this.airs = null;
    this.alights(a.top - g, a);
  }
  // it has lost the floor. Bodies that can fall by their own weight do that, and return true
  losesFloor() {
    return false;
  }
  // it has come down h metres. One law for everybody; on: whoever it came down on
  alights(h, a = {}) {
    if (this.gone) return;
    const k = smooth(1, 12, h), harm = fallHarm(h) * (a.leap ? 0.7 : 1);
    this.fellBy = null;
    if (h > 1.2) Impact.land(this.pos.slice(), lerp(0.7, 3 + 2 * min(this.mass || 1, 3), k), { snd: Snd.has('fall') ? 'fall' : undefined, still: h < 3 });
    if (abs(h) > 2 && this.home) (this.home.x = this.pos[0]), (this.home.y = this.pos[1]), (this.home.z = this.pos[2]); // it cannot go back up: this is where it lives now
    if (this.dead || harm <= 0) return;
    // neither its shell nor its luck has a say in it: a floor strikes the whole of a body at once
    const h0 = { p: this.core(), dir: [0, 1, 0], swing: [0, 1, 0], part: 'body', by: a.by, move: 'fall', heavy: harm > 0.12 };
    this.hp -= harm * this.maxHp;
    if (this.hp <= 0) {
      this.hp = 0;
      this.die(h0);
    } else this.hurt(0.01, 20 + 160 * harm, h0);
  }
  // the black water has it: nothing comes back out of that
  sinks() {
    const x = this.pos[0], z = this.pos[2];
    this.airs = null;
    if (this.sunk) return;
    this.sunk = 1;
    FX.splash([x, 0, z], 1.4 + this.r, 40);
    Impact.land([x, 0, z], 2.5, { still: true });
    if (!this.dead) {
      this.hp = 0;
      this.die();
    }
    G.after(0.5, () => (this.gone = true));
  }
  set(s, d = 0) {
    if (s !== this.state) Snd.broke(this.pos); // whatever it was about to do, it does not do now, and that is not heard either
    this.state = s;
    this.st = 0;
    this.dur = d;
  }
  tickCommon(dt) {
    this.hitT = max(0, this.hitT - dt);
    this.seen = max(0, this.seen - dt);
    this.ghost = this.ghost > this.hp ? max(this.hp, this.ghost - (this.hitT > 0 ? 0 : this.maxHp * 0.5) * dt) : this.hp;
    this.open = max(0, this.open - dt);
    if (this.hitT <= 0) this.stance = max(0, this.stance - 6 * dt);
    this.st += dt;
  }
  flashV() {
    const k = sat((this.hitT - 0.41) * 11);
    return k > 0 ? [0.9, 1.5, 1.45, k * (this.r > 0.8 ? 0.16 : 0.34)] : null;
  }
}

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
  dist() {
    return dist2(this.pos, G.player.pos) - this.r - G.player.r;
  }
  ang() {
    return wrapA(yawOf(this.pos, G.player.pos) - this.yaw);
  }
  face(k, dt) {
    this.yaw = dampA(this.yaw, yawOf(this.pos, G.player.pos), k, dt);
  }
  go(vx, vz, dt) {
    this.v[0] = damp(this.v[0], vx, 6, dt);
    this.v[1] = damp(this.v[1], vz, 6, dt);
    let [x, z] = World.collide(this.pos[0] + this.v[0] * dt, this.pos[2] + this.v[1] * dt, this.r, this.zMin, this.zMax);
    for (const f of G.foes)
      if (f !== this && !f.dead && !f.dormant) {
        const dx = x - f.pos[0],
          dz = z - f.pos[2],
          d = hypot(dx, dz),
          m = f.r + this.r;
        if (d < m && d > 1e-4) {
          const k = min(m - d, 2.5 * dt) / d; // eased apart, never snapped
          x += dx * k;
          z += dz * k;
        }
      }
    this.pos[0] = x;
    this.pos[2] = z;
    this.pos[1] = damp(this.pos[1], World.height(x, z), 10, dt);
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

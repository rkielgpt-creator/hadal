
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
    if (this.heft === undefined) this.heft = this.r > 0.6 ? 1 : 0;



    this.lost = {};
    this.pos = [o.x, World.height(o.x, o.z, o.y === undefined ? World.land(o.x, o.z) : o.y), o.z];
    this.home = { x: o.x, y: this.pos[1], z: o.z, yaw: this.yaw };
    this.v = [0, 0];
  }

  vital() {
    return this.core();
  }

  onLose(part, h) {}

  onHook(h) {}

  onHaul(dt, o) {}

  onShove(o) {}

  dist() {
    const p = this.prey || G.player;
    return off3(this.pos, p.pos) - this.r - p.r;
  }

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
          const k = min(m - d, 2.5 * dt) / d;
          x += dx * k;
          z += dz * k;
        }
      }
    [x, z] = this.below(x, z, dt);
    this.pos[0] = x;
    this.pos[2] = z;
    this.onFloor(x, z, dt);
  }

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

  onFloor(x, z, dt) {
    const y = this.pos[1],
      g = World.height(x, z, y);
    let a = this.airs;
    if (!a) {
      if (y - g < 0.95) return void (this.pos[1] = damp(y, g, g - y > 0.1 ? 24 : 10, dt));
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

  losesFloor() {
    return false;
  }

  alights(h, a = {}) {
    if (this.gone) return;
    const k = smooth(1, 12, h), harm = fallHarm(h) * (a.leap ? 0.7 : 1);
    this.fellBy = null;
    if (h > 1.2) Impact.land(this.pos.slice(), lerp(0.7, 3 + 2 * min(this.mass || 1, 3), k), { snd: Snd.has('fall') ? 'fall' : undefined, still: h < 3 });
    if (abs(h) > 2 && this.home) (this.home.x = this.pos[0]), (this.home.y = this.pos[1]), (this.home.z = this.pos[2]);
    if (this.dead || harm <= 0) return;

    const h0 = { p: this.core(), dir: [0, 1, 0], swing: [0, 1, 0], part: 'body', by: a.by, move: 'fall', heavy: harm > 0.12 };
    this.hp -= harm * this.maxHp;
    if (this.hp <= 0) {
      this.hp = 0;
      this.die(h0);
    } else this.hurt(0.01, 20 + 160 * harm, h0);
  }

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
    if (s !== this.state) Snd.broke(this.pos);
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

// ───────────────────────── out of a hole ──────────────────────────────────────────────────────────────────────────────────────────────────────────
// The ground is grown and not drawn by hand, and however well it is looked over there will be a cleft in a cliff somewhere that he can slide into and
// nobody could climb out of. Who pushes for a while and gets nowhere, in a place with no way out of it, finds himself where he last stood free.
// marks: such places, a few metres apart, the newest last. pin: where he has been for how long
Object.assign(Player.prototype, {
  unpin(dt) {
    const p = this.pos, a = this.pin || (this.pin = { x: p[0], y: p[1], z: p[2], t: 0 }), M = this.marks || (this.marks = []), m = M[M.length - 1];
    if (hypot(p[0] - a.x, p[2] - a.z) > 1.3 || abs(p[1] - a.y) > 1.6) {
      Object.assign(a, { x: p[0], y: p[1], z: p[2], t: 0 });
      if (m && dist2(m, p) > 60) M.length = 0; // another place altogether
      if (!this.aloft && this.state === 'move' && this.sp > 1 && (!m || dist2(m, p) > 2.5) && this.firm(p)) {
        M.push(p.slice());
        if (M.length > 6) M.shift();
      }
      return;
    }
    if (this.dead || G.cut || G.moving || !(this.wish > 0.9 || this.aloft)) return;
    if ((a.t += dt) < 2.4) return;
    a.t = -3;
    if (this.shutIn(p)) this.drawnOut();
  },
  // is the ground there fit to stand on, a step all round?
  firm(p) {
    for (let i = 0; i < 8; i++) if (abs(World.height(p[0] + sin(i * 0.7854) * 0.7, p[2] + cos(i * 0.7854) * 0.7, p[1] + 0.4) - p[1]) > 0.45) return false;
    return true;
  },
  // No way out? He tries it in steps of a third of a metre, and may go wherever the walls and the land let him
  shutIn(p, reach = 3) {
    const S = 0.34, seen = new Set([0]), Q = [[0, 0, p[1]]];
    for (let i = 0; i < Q.length; i++) {
      if (i > 120) return false; // so much room is no hole
      const [a, b, y] = Q[i];
      for (let k = 0; k < 8; k++) {
        const u = a + round(sin(k * 0.7854)), v = b + round(cos(k * 0.7854)), id = u * 64 + v;
        if (seen.has(id)) continue;
        const x = p[0] + u * S, z = p[2] + v * S, [nx, nz] = World.collide(x, z, this.r, G.zMin, G.zMax, y, true, 1.75);
        if (hypot(nx - x, nz - z) > 0.16) continue;
        const h = World.height(x, z, y);
        if (h > y + 0.5) continue;
        seen.add(id);
        if (hypot(x - p[0], z - p[2]) > reach) return false;
        Q.push([u, v, h]);
      }
    }
    return true;
  },
  // the last place where he stood free, or without one the nearest that is free
  backTo() {
    const p = this.pos, M = this.marks;
    for (let m; (m = M.pop()); ) if (dist2(m, p) > 1.5 && this.firm(m) && !this.shutIn(m)) return m;
    for (let r = 2; r < 16; r += 1.5)
      for (let i = 0; i < 12; i++) {
        const x = p[0] + sin(i * 0.5236) * r, z = p[2] + cos(i * 0.5236) * r, q = [x, World.height(x, z, p[1] + 3), z];
        if (q[1] > 0.1 && World.walk(x, z, q[1]) < 0 && !World.blockers(x, z, 0.6).some(s => hypot(x - s[0], z - s[1]) < s[2] + 0.6) && this.firm(q) && !this.shutIn(q)) return q;
      }
    return null;
  },
  drawnOut() {
    const to = this.backTo();
    if (!to) return;
    UI.fade(1, 260);
    Bus.emit('freed', { from: this.pos.slice(), to });
    this.inv = max(this.inv, 1.6);
    Snd.play('clothSnap', { p: this.pos, v: 0.6 });
    G.after(0.34, () => {
      const M = this.marks, st = this.st;
      if (!this.dead) {
        G.put({ p: to, yaw: this.yaw, cam: G.cam.yaw, hp: this.hp, flask: this.flask });
        this.start('rise', 10);
        this.inv = 1.2;
        this.st = st;
        this.marks = M;
        this.pin = null;
      }
      UI.fade(0, 520);
    });
  },
});

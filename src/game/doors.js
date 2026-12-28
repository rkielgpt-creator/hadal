// ───────────────────────── doors and scenes: rising water that closes a way, and the frame round anything the player only watches ─────────────────────────
Object.assign(G, {
  curtains: [],
  // addCurtain({ p: [x, y, z], yaw, w: half-width, h: 7, node }): a wall of rising water, open until shut. In a lair nobody has to work it:
  // it closes when a great foe near by joins the fight, and falls when that foe, or the player, does. Hands back { shut(v), closed, remove() }
  addCurtain(o) {
    const yaw = o.yaw || 0,
      c = { h: 7, w: 2.4, ...o, closed: false, k: 0, nx: sin(yaw), nz: cos(yaw) };
    c.s = { k: 0, m: m4trs(c.p, qaxis(0, 1, 0, yaw)), r0: c.w * 2 + 0.8, r1: 0, h: c.h, c: [0.24, 0.62, 0.68], t: 0, keep: true, a: 0 };
    FX.surf.push(c.s);
    c.shut = v => {
      if (v === c.closed) return;
      c.closed = v;
      Snd.play('part', { p: c.p, r: v ? 0.8 : 1.1 });
      if (v) for (let i = -2; i <= 2; i++) FX.splash([c.p[0] + c.nz * i * c.w * 0.45, 0, c.p[2] - c.nx * i * c.w * 0.45], 0.8, 12);
    };
    c.remove = () => {
      listDrop(this.curtains, c);
      FX.surf = FX.surf.filter(s => s !== c.s);
    };
    this.curtains.push(c);
    return c;
  },
  stepCurtains(dt) {
    for (const c of this.curtains) {
      c.k = damp(c.k, c.closed ? 1 : 0, c.closed ? 5 : 1.6, dt);
      c.s.a = c.k * this.parted(c, dt);
    }
  },
  // Nobody watches a fight through falling water: a curtain that has come to stand between the eye and him, or right before the lens, thins out until the eye is on his side. (Not in a scene: whoever stages one knows what he wants to show.)
  // c: { p, nx, nz, w }. → how much of it is there, 0 to 1
  parted(c, dt) {
    const e = this.lastCam && this.lastCam.pos, q = this.player.pos;
    let on = 1;
    if (e && !this.player.dead && !this.cine) {
      const a = (e[0] - c.p[0]) * c.nx + (e[2] - c.p[2]) * c.nz, b = (q[0] - c.p[0]) * c.nx + (q[2] - c.p[2]) * c.nz,
        side = (x, z) => abs((x - c.p[0]) * c.nz - (z - c.p[2]) * c.nx), t = a * b < 0 ? a / (a - b) : 1;
      if (a * b < 0 && side(lerp(e[0], q[0], t), lerp(e[2], q[2], t)) < c.w + 1.5) on = 0.06;
      if (side(e[0], e[2]) < c.w + 1.5) on = min(on, smooth(0.3, 1.6, abs(a)));
    }
    return (c.on = damp(c.on === undefined ? 1 : c.on, on, on < (c.on ?? 1) ? 16 : 3, dt));
  },
  // keeps a body of radius r out of beacons, and on its own side of whatever is closed; World.collide asks
  bar(x, z, r, y = World.ref) {
    for (const b of this.beacons) {
      if (!b.act || abs(b.p[1] - y) > 2.6) continue; // a beacon that is part of a finished level is among that level's solids
      const dx = x - b.p[0],
        dz = z - b.p[2],
        m = r + 1.1,
        q = dx * dx + dz * dz;
      if (q < m * m && q > 1e-6) {
        x = b.p[0] + (dx / sqrt(q)) * m;
        z = b.p[2] + (dz / sqrt(q)) * m;
      }
    }
    for (const c of this.curtains) {
      if (!c.closed || abs(c.p[1] - y) > 3) continue;
      const dx = x - c.p[0],
        dz = z - c.p[2],
        d = dx * c.nx + dz * c.nz;
      if (abs(d) > r + 0.3 || abs(dx * c.nz - dz * c.nx) > c.w + r) continue;
      const m = (d < 0 ? -1 : 1) * (r + 0.3) - d;
      x += c.nx * m;
      z += c.nz * m;
    }
    return [x, z];
  },
  // ───── the player only watches: bars close, the hero stands, nothing can touch him. frame(false) gives everything back
  frame(on) {
    const p = this.player;
    this.cut = on;
    UI.bars(on);
    if (on) {
      this.unlock();
      if (p.state !== 'move' && !p.dead) p.stop(8);
    } else UI.hud(true);
  },
  // a whole scene in one call: scene({ d, f, out, end, skip, beats: [[seconds, fn], …] }), f as for G.cine
  scene(o) {
    this.frame(true);
    const run = (this.scenes = (this.scenes || 0) + 1);
    for (const [t, fn] of o.beats || []) this.after(t, () => run === this.scenes && this.cut && fn());
    this.cine = {
      t: 0,
      ...o,
      end: () => {
        this.frame(false);
        if (o.end) o.end();
      },
    };
  },
});
{
  // a lair shuts behind you while its keeper lives
  const near = f => G.curtains.filter(c => !c.manual && dist2(c.p, f.pos) < 46);
  Bus.on('boss', ({ foe, phase }) => {
    if (phase === 'end') for (const c of G.curtains.filter(c => !c.manual)) c.shut(false);
    else for (const c of near(foe)) if (abs((G.player.pos[0] - c.p[0]) * c.nx + (G.player.pos[2] - c.p[2]) * c.nz) > 0.8) c.shut(true);
  });
  Bus.on('respawn', () => G.curtains.filter(c => !c.manual).forEach(c => c.shut(false)));
}

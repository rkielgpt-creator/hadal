// ───────────────────────── Ondrel: the rest of the office (abbess.js) ─────────────────────────
//   hem      whoever stays at her skirts: she draws all twelve arms in and up, and lays them down round her at once, in front and behind
//   crook    whoever stays away: the crozier goes out beside you, round behind you, and brings you home
//   take     the long hand, open. What it takes she lifts to her face (kiss), to hear it. Fight your way out, or be let go from there
//   ascend   she goes up into the dark, and the light on the floor under her comes after you. Then it stands still, and then she comes down on it
//   rosary   the pearls go round her instead of over her, low, a fence that hurts. A blow breaks one, a flare all that are near. What is left she sends after you
// and the slam may wait, up there, for somebody who always rolls too soon: her voice says when.
// She learns what you do (Habits), and does not show you the same thing over and over (Shown). At first she only does what she always did.
{
  const B0 = AB,
    all = { hip: B0.hip, hipR: B0.hipR, ch: B0.ch, hd: B0.hd, rh: B0.rh, sw: B0.sw, lh: B0.lh, la: B0.la },
    K = (n, d, k, o) => (AC[n] = new Clip(n, d, P_ABB, k, { lag: 1.6, ...o }));
  K('hem', 2.35, [
    [0, all],
    [0.34, { hip: [0, -0.24, 0], hipR: [8, -8, 0], ch: [20, -10, 0], hd: [8, 6, 0], rh: [-1.0, -0.5, 0.66], sw: [-14, 80], lh: [0.8, -0.9, 0.7] }],
    [0.78, { hip: [0, 0.78, 0], hipR: [-5, 22, 0], ch: [-14, 16, 0], hd: [24, -20, 0], rh: [-1.2, 0.0, 0.5], sw: [-16, 84], lh: [1.35, 0.5, 0.35], la: [80, 40] }],
    [0.88, { hip: [0, 0.8, 0], hipR: [-6, 24, 0], ch: [-15, 18, 0], hd: [25, -22, 0], lh: [1.38, 0.56, 0.32] }],
    [1.0, { hip: [0, -0.62, 0], hipR: [12, -8, 0], ch: [30, -6, 0], hd: [-10, 4, 0], rh: [-1.02, -0.2, 0.68], sw: [-12, 82], lh: [1.3, -1.05, 0.55], la: [90, -20] }],
    [1.14, { hip: [0, -0.5, 0], hipR: [10, -5, 0], ch: [25, -4, 0], hd: [-4, 2, 0], lh: [1.24, -0.95, 0.56] }],
    [1.6, { hip: [0, -0.46, 0], ch: [24, -3, 0], hd: [2, 0, 0], lh: [1.2, -0.96, 0.58] }],
    [2.35, all],
  ], {
    hit: [0.98, 1.1], voice: true, dmg: 20, kind: 'slam', claw: true,
    gown: T => (T < 0.92 ? (T > 0.2 ? 'gather' : 'rest') : T < 1.66 ? 'splat' : 'rest'),
    bites(f, c) {
      const p = G.player;
      if (!f.ev.down) {
        f.ev.down = 1;
        const q = [f.pos[0], f.gy + 0.02, f.pos[2]];
        FX.splash(q, 2.9, 44);
        FX.splash(q, 1.5, 16);
        G.shake(0.6);
        Snd.play('slam', { p: q, v: 0.9, r: 1.2 });
        Snd.play('thudFlesh', { p: q, v: 1.1, r: 0.7 });
        f.dip = { x: 0, v: -3 };
      }
      if (f.ev.hit || dist2(f.pos, p.pos) > 2.95 + p.r || p.pos[1] - f.gy > 1.1) return;
      if (p.takeHit({ dmg: c.dmg, kind: c.kind, foe: f, from: f.pos }) === 'hit') f.ev.hit = 1;
    },
  });
  K('crook', 3.1, [
    [0, all],
    [0.4, { rh: [-1.0, -0.2, 0.55], sw: [-10, 78], lh: [0.25, -0.5, 0.95], ch: [4, -14, 0], hipR: [2, -6, 0], hip: [0, 0.05, -0.12], hd: [10, 10, 0], x2: [0.6] }],
    [0.86, { rh: [-0.72, 0.72, 0.62], sw: [16, 88], ch: [-12, -4, 0], hipR: [-2, 2, 0], hip: [0, 0.5, -0.26], hd: [22, -4, 0], x2: [1] }],
    [1.02, { rh: [-0.7, 0.78, 0.58], sw: [20, 90], ch: [-13, -2, 0], hip: [0, 0.53, -0.28], hd: [23, -6, 0], x2: [1] }],
    [1.2, { rh: [-0.2, -0.2, 1.45], sw: [34, 18], ch: [22, 16, 0], hipR: [8, 8, 0], hip: [0, 0, 0.3], hd: [-4, -14, 0], x2: [1] }],
    [1.32, { rh: [-0.1, -0.98, 1.42], sw: [31, -11], ch: [36, 18, 0], hipR: [13, 10, 0], hip: [0, -0.46, 0.5], hd: [-16, -14, 0], x2: [1] }],
    [1.46, { rh: [-0.1, -0.96, 1.4], sw: [30, -10], ch: [35, 18, 0], hipR: [13, 10, 0], hip: [0, -0.46, 0.5], hd: [-15, -14, 0], x2: [1] }],
    [1.62, { rh: [-0.46, -0.94, 1.12], sw: [12, -10], ch: [28, 0, 0], hipR: [10, 0, 0], hip: [0, -0.4, 0.2], hd: [-8, -2, 0], x2: [1] }],
    [1.8, { rh: [-0.98, -0.8, 0.52], sw: [-8, -6], ch: [12, -28, 0], hipR: [5, -18, 0], hip: [0.02, -0.26, -0.3], hd: [2, 20, 0], x2: [1] }],
    [2.05, { rh: [-1.15, -0.7, 0.3], sw: [-14, 4], ch: [6, -34, 0], hipR: [3, -22, 0], hip: [0.02, -0.18, -0.4], hd: [6, 26, 0], x2: [0.8] }],
    [2.55, { rh: [-1.1, -0.5, 0.5], sw: [-20, 50], ch: [5, -14, 0], hipR: [3, -8, 0], hip: [0, 0, -0.12], hd: [10, 10, 0], lh: [0.6, -0.7, 0.8], x2: [0] }],
    [3.1, all],
  ], {
    root: [[0, 0], [1.05, 0.1], [1.32, 0.7], [1.5, 0.7], [1.95, 0]], slide: [[0.7, 0], [1.2, 0.95], [2.0, 0.95], [2.6, 0]], grip2: -0.65,
    hit: [1.48, 1.84], voice: true, whoosh: 1.5, dmg: 14, kind: 'heavy', chain: 2.3, next: 'slam', trailAll: true,
    does(f, T) {
      if (T < 1.31 || f.ev.lies) return;
      f.ev.lies = 1;
      const q = f.staffAt(3.0);
      q[1] = f.gy + 0.02;
      FX.splash(q, 0.7, 14);
      Snd.play('hitWood', { p: q, v: 0.8, r: 0.6 });
      Snd.play('erupt', { p: q, v: 0.35, r: 1.2 });
    },
    bites(f, c) {
      if (f.ev.hit) return;
      if (!f.ev.on) (f.ev.on = 1), (f.la = f.lb = null);
      const p = G.player, a = f.staffAt(-0.3 - f.rig.slide), b = f.staffAt(3.2), h = G.sweep(f.la || a, f.lb || b, a, b, p.caps(), 0.22);
      f.la = a;
      f.lb = b;
      if (!h) return;
      // it has him from behind, and he goes where it goes
      const r = p.takeHit({ dmg: c.dmg, kind: c.kind, foe: f, parry: true, from: [b[0], p.pos[1], b[2]] });
      if (r === 'hit' || r === 'parry') f.ev.hit = 1;
      if (r === 'hit' && !p.dead) f.tow = 0.42;
    },
  });
  const REACH = { lh: [0.62, -1.02, 1.5], la: [80, 0], ch: [36, 6, 0], hipR: [14, 2, 0], hip: [0, -0.56, 0.5], hd: [-12, -2, 0], rh: [-1.25, -0.45, 0.1], sw: [-60, 66] };
  K('take', 2.7, [
    [0, all],
    [0.42, { lh: [1.3, -0.2, 0.5], la: [40, 30], ch: [6, 22, -4], hipR: [5, 12, 0], hip: [0, 0.02, -0.25], hd: [8, -18, 0], rh: [-1.06, -0.5, 0.42], sw: [-26, 70] }],
    [0.92, { lh: [1.42, 0.6, 0.42], la: [10, 60], ch: [-4, 32, -6], hipR: [0, 18, 0], hip: [0, 0.22, -0.45], hd: [16, -26, 0], rh: [-1.1, -0.45, 0.32], sw: [-36, 68] }],
    [1.1, { lh: [1.42, 0.62, 0.4], ch: [-5, 33, -6], hip: [0, 0.24, -0.46], hd: [17, -27, 0] }],
    [1.27, REACH],
    [1.38, { ...REACH, lh: [0.16, -1.2, 1.46], ch: [38, -8, 0] }],
    [1.8, { ...REACH, lh: [0.1, -1.14, 1.4], ch: [35, -10, 0], hip: [0, -0.48, 0.42] }],
    [2.2, { lh: [0.6, -0.9, 1.0], ch: [18, -2, 0], hipR: [8, 0, 0], hip: [0, -0.2, 0.18], hd: [4, 2, 0] }],
    [2.7, all],
  ], {
    root: [[0, 0], [0.95, -0.35], [1.12, -0.2], [1.34, 1.9], [1.6, 2.0]], hit: [1.2, 1.42], voice: true, dmg: 6, kind: 'light', claw: true,
    bites(f, c) {
      if (f.ev.hit) return;
      if (!f.ev.on) (f.ev.on = 1), (f.la = f.lb = null);
      const p = G.player, a = f.rig.P[8], b = f.rig.attach(9, [2.45, 1.42, 0.1]), h = G.sweep(f.la || a, f.lb || b, a, b, p.caps(), 0.36);
      f.la = a.slice();
      f.lb = b;
      if (!h) return;
      const r = p.takeHit({ dmg: c.dmg, kind: c.kind, foe: f, parry: true, from: f.pos });
      if (r === 'hit' || r === 'parry') f.ev.hit = 1;
      if (r !== 'hit' || p.dead) return;
      p.st = max(p.st, 1);
      const held = p.hold({ by: f, at: () => f.rig.attach(9, [2.26, 1.5, 0.2]), yaw: () => f.yaw + PI, dur: 4.4, need: 12, onFree: broke => {
        f.has = false;
        if (f.dead || f.name_ !== 'kiss') return;
        if (broke) {
          f.set('reel');
          f.clipSet('reel', 9);
          f.stance += 26;
          Snd.play('abbessCry', { p: f.pos, r: 1.15, v: 0.8 });
        }
      } });
      if (!held) return;
      f.has = true;
      f.attack('kiss', 9);
      Snd.play('thudFlesh', { p: p.pos, v: 1, r: 1.1 });
      Snd.play('armor', { p: p.pos, v: 0.9, r: 0.85 });
    },
  });
  K('kiss', 4.6, [
    [0, { ...REACH, lh: [0.3, -1.16, 1.46] }],
    [0.3, { ...REACH, lh: [0.24, -0.9, 1.4], ch: [28, 0, 0], hip: [0, -0.35, 0.3], hd: [-2, 0, 0] }],
    [0.95, { lh: [0.2, 0.34, 1.12], la: [60, 40], ch: [4, -4, 0], hipR: [3, 0, 0], hip: [0, 0.05, 0], hd: [22, -4, 4], rh: [-1.05, -0.55, 0.5], sw: [-18, 74] }],
    [1.4, { lh: [0.16, 0.5, 0.98], ch: [8, -3, 0], hd: [28, -2, 7], hip: [0, 0.08, 0] }],
    [2.1, { lh: [0.17, 0.46, 0.96], ch: [10, -4, 1], hd: [30, 2, -6], hip: [0, 0.03, 0] }],
    [2.8, { lh: [0.16, 0.52, 0.95], ch: [9, -2, -1], hd: [31, -2, 5], hip: [0, 0.09, 0] }],
    [3.2, { lh: [1.35, 0.75, 0.3], ch: [-6, 30, -5], hipR: [0, 16, 0], hip: [0, 0.2, -0.3], hd: [14, -24, 0] }],
    [3.42, { lh: [0.3, -0.5, 1.6], ch: [26, -4, 0], hipR: [10, -4, 0], hip: [0, -0.3, 0.3], hd: [-6, 4, 0] }],
    [3.56, { lh: [-0.3, -0.95, 1.45], ch: [30, -20, 0], hipR: [12, -12, 0], hip: [0, -0.38, 0.35], hd: [-8, 14, 0] }],
    [4.6, all],
  ], {
    does(f, T) {
      const p = G.player;
      if (!f.has) return;
      [1.35, 2.0, 2.65].forEach((t, i) => {
        if (T < t || f.ev['k' + i]) return;
        f.ev['k' + i] = 1;
        f.alarm = 1;
        Snd.play('abbessIdle', { p: f.core(), v: 1, r: 0.8 });
        p.takeHit({ dmg: 6, kind: 'light', foe: f, parry: false, from: f.pos });
      });
      // what he has to say goes up to her
      if (T > 1.1 && T < 2.9 && random() < 0.7) {
        const a = p.core ? p.core() : vadd(p.pos, [0, 1.1, 0]), h = f.rig.attach(5, [rnd(-0.1, 0.1), 4.35, 0.25]);
        FX.add({ p: vadd(a, [rnd(-0.2, 0.2), rnd(-0.2, 0.3), rnd(-0.2, 0.2)]), v: vmul(vsub(h, a), 1.7), t: 2, s: 0.02, c: vmul(f.col, 1.8), l: 0.55, st: 0.1 });
      }
      if (T > 3.4 && !f.ev.off) {
        f.ev.off = 1;
        f.has = false;
        const d = dirY(f.yaw);
        p.release(false);
        p.inv = 0;
        p.aloft = false;
        p.goT = 0.6;
        p.takeHit({ dmg: 9, kind: 'slam', foe: f, parry: false, from: f.pos });
        p.v[0] = d[0] * 5;
        p.v[1] = d[2] * 5;
        Snd.play('swingBig', { p: f.pos, r: 0.8 });
      }
    },
  });
  const HANG = { hip: [0, 0.2, 0], hipR: [0, 0, 0], ch: [-12, 0, 0], hd: [34, 0, 0], rh: [-1.52, 0.4, 0.18], sw: [-14, 86], lh: [1.62, 0.45, 0.18], la: [70, 40] },
    UP = 6.4, LIFT = [0.5, 1.55], STOP = 2.5, DROP = 3.05, LAND = 3.5;
  K('ascend', 5.1, [
    [0, all],
    [0.42, { hip: [0, -0.5, 0], hipR: [10, 0, 0], ch: [26, 0, 0], hd: [2, 0, 0], rh: [-1.05, -0.35, 0.6], sw: [-14, 82], lh: [1.1, -1.1, 0.5] }],
    [0.8, { hip: [0, 0.3, 0], ch: [-16, 0, 0], hd: [18, 0, 0], rh: [-1.25, 0.05, 0.4], sw: [-14, 85], lh: [1.25, -0.5, 0.1] }],
    [1.5, HANG],
    [2.4, { ...HANG, ch: [-6, 6, 2], hd: [36, -4, 2] }],
    [2.95, { ...HANG, ch: [-22, 0, 0], hd: [40, 0, 0], rh: [-1.6, 0.8, 0.1], lh: [1.7, 0.85, 0.1] }],
    [3.36, { ...HANG, ch: [8, 0, 0], hd: [30, 0, 0] }],
    [3.54, { hip: [0, -0.95, 0], hipR: [14, 0, 0], ch: [38, 0, 0], hd: [-12, 0, 0], rh: [-1.1, 0.15, 0.7], sw: [-8, 86], lh: [1.3, -1.2, 0.6], la: [90, -30] }],
    [3.8, { hip: [0, -0.72, 0], hipR: [12, 0, 0], ch: [31, 0, 0], hd: [-4, 0, 0], rh: [-1.06, 0, 0.7], lh: [1.22, -1.05, 0.6] }],
    [4.4, { hip: [0, -0.66, 0], ch: [28, 2, 0], hd: [6, 0, 0], rh: [-1.05, -0.05, 0.68], lh: [1.15, -1.02, 0.6] }],
    [5.1, all],
  ], {
    cry: 2.75,
    gown: T => (T < 0.5 ? 'rest' : T < LAND ? 'trail' : T < LAND + 0.6 ? 'splat' : 'rest'),
    does(f, T, dt) {
      const p = G.player;
      f.high = UP * smooth(LIFT[0], LIFT[1], T) * (T > DROP ? max(0, 1 - pow((T - DROP) / (LAND - DROP), 2)) : 1);
      if (T > LIFT[0] && !f.ev.up) {
        f.ev.up = 1;
        f.r0 = f.r0 || f.r;
        f.r = 0.05; // there is nothing of her down here to run into
        FX.splash([f.pos[0], f.gy, f.pos[2]], 2.4, 34);
        Snd.play('gurgle', { p: f.pos, v: 1.1 });
        Snd.play('clothSnap', { p: f.pos, r: 0.5, v: 1 });
      }
      if (T > 1.1 && T < STOP && !p.dead) {
        // over him, as fast as somebody walks who does not have to run
        const a = yawOf(f.pos, p.pos), d = dist2(f.pos, p.pos), v = min(d * 2.6, 4.6) * dt, [x, z] = World.collide(f.pos[0] + sin(a) * v, f.pos[2] + cos(a) * v, 0.95);
        f.pos[0] = x;
        f.pos[2] = z;
      }
      if (T > 0.9 && T < LAND) {
        const k = smooth(0.9, STOP, T), q = [f.pos[0], f.gy + 0.05, f.pos[2]], on = T > STOP;
        FX.glows.push({ p: q, s: 2.5 - 0.5 * k, c: vmul(f.col, (0.25 + 0.5 * k) * (on ? 1.5 + 0.5 * sin(T * 40) : 1)), t: 5 });
        if (random() < dt * (on ? 60 : 26)) FX.add({ p: [q[0] + rnd(-1.4, 1.4), f.gy + f.high + rnd(0, 1), q[2] + rnd(-1.4, 1.4)], v: [0, -9, 0], t: 2, s: 0.012, c: vmul(f.col, 0.8), l: 0.6, st: 0.06 });
        if (on && !f.ev.stop) (f.ev.stop = 1), Snd.play('columnWarn', { p: q, v: 1.1, r: 0.8 });
      }
      if (T < LAND || f.ev.land) return;
      f.ev.land = 1;
      f.r = f.r0;
      f.dip = { x: 0, v: -7 };
      f.alarm = 1.2;
      const q = [f.pos[0], f.gy, f.pos[2]], near = dist2(f.pos, p.pos) < 2.35 + p.r && p.pos[1] - f.gy < 2.2;
      Impact.land(q, 7, { r: 1.5, c: vmul(f.col, 1.1), ring: 0 });
      G.light([q[0], q[1] + 1.2, q[2]], vmul(f.col, 5), 12, 0.6);
      Snd.play('wave', { p: q });
      const hit = near && p.takeHit({ dmg: 34, kind: 'slam', foe: f, from: q }) === 'hit' ? 1 : 0;
      (f.waves = f.waves || []).push({ i: FX.ring(q[0], q[2], 1.4), r: near ? 2.6 : 0.6, x: q[0], z: q[2], hit, mx: 11 });
    },
  });
  K('rosary', 2.2, [
    [0, all],
    [0.5, { lh: [0.75, 0.5, 0.9], la: [80, 40], ch: [-2, -16, 0], hd: [8, 12, 0], hip: [0, 0.2, -0.05] }],
    [0.9, { lh: [1.3, 0.9, 0.35], ch: [-10, 18, -3], hipR: [0, 10, 0], hd: [12, -14, 0], hip: [0, 0.4, 0] }],
    [1.15, { lh: [0.7, -0.6, 1.3], ch: [14, -4, 0], hipR: [6, -4, 0], hd: [6, 2, 0], hip: [0, 0.05, 0.1] }],
    [1.4, { lh: [-0.2, -0.75, 1.2], ch: [16, -20, 0], hipR: [6, -12, 0], hd: [6, 14, 0], hip: [0, 0, 0.1] }],
    [2.2, all],
  ], { ev: 1.05 });
  // [from, to] metres, how wide ahead, how much, seconds until she does it again, and how much of her life she must have lost first (Picks, kit_wits.js)
  const last = () => Watch.last && Watch.last.act,
    OFFICE = {
      sweep: { near: 0, far: 5, w: 1.1, cool: 3, on: (f, an, d) => (d < 3.6 ? 1.2 : 0.8) },
      slam: { near: 0, far: 6.5, w: 1, cool: 4, on: (f, an, d) => (d < 1.5 ? 0.6 : 1) },
      glide: { near: 1.5, far: 99, w: 1.05, cool: 4, on: (f, an, d) => (d < 3.4 ? 0.5 : 1) * (last() === 'drink' ? 1.8 : 1) },
      cast: { near: 3.4, far: 99, w: 0.9, cool: 8, on: (f, an, d) => (f.wreath && f.wreath.length ? 0 : d > 6.5 ? 1.2 : 0.8) },
      plunge: { near: 3.4, far: 99, w: 0.95, cool: 10, on: (f, an, d) => (last() === 'still' ? 1.4 : 1) },
      sea: { near: 6, far: 99, w: 0.95, cool: 20, on: f => (f.phase2 ? 1 : 0) },
      nova: { near: 0, far: 3.4, w: 0.85, cool: 11, on: f => (f.phase2 ? 1 : 0) },
      hem: { near: 0, far: 2.6, arc: 9, w: 0.7, cool: 6, from: 0.04, on: (f, an) => (an > 1.1 ? 2 : 0.6 + 0.35 * clamp(Habits.chain - 1.5, 0, 2)) },
      crook: { near: 3.1, far: 6.1, w: 0.85, cool: 12, from: 0.08, on: () => 1 + sat(Habits.sips) + (last() === 'drink' ? 1.6 : 0) },
      take: { near: 1.6, far: 4.6, w: 0.75, cool: 20, from: 0.2, on: () => (G.player.held || G.player.hp < 25 ? 0 : 1 + (last() === 'still' ? 0.6 : 0) + (last() === 'drink' ? 1 : 0)) },
      ascend: { near: 1.5, far: 12, w: 0.75, cool: 26, from: 0.14 },
      rosary: { near: 0, far: 7, w: 0.6, cool: 34, from: 0.1, on: f => (f.pearls.length ? 0 : 1) },
    },
    P = Abbess.prototype,
    { update, attack, special, clear, pop, die, hazards } = P;
  P.think = function (d) {
    const first = this.phase2 && !this.seaDone;
    if (first) this.seaDone = 1;
    this.attack(first ? 'sea' : Picks.of(this, OFFICE, d, abs(this.ang())) || 'slam');
  };
  // somebody behind her, at her skirts, need not wait until she has turned round
  P.hemmed = function (d) {
    return d < 2.5 && abs(this.ang()) > 1.2 && G.time - ((this.did && this.did.hem) || -9) > 5 && this.hp < this.maxHp * 0.96;
  };
  P.attack = function (n, w) {
    const d = this.dist(), near = d < 2.7 && this.hp < this.maxHp * 0.96;
    if (this.state === 'attack') {
      // what comes out of what: she does not end every sentence the same way
      const c = this.name_, r = random();
      if (c === 'sweep' && near && r < 0.22) (n = 'hem'), (w = 9);
      else if (c === 'crook') (n = r < 0.45 && near ? 'hem' : r < 0.75 || G.player.hp < 25 ? 'slam' : 'take'), (w = 8);
    }
    this.has = this.has && n === 'kiss';
    attack.call(this, n, w);
    this.stay = n === 'slam' && Habits.rolls > 2.5 && random() < 0.4 ? rnd(0.25, 0.55) : 0;
    if (n !== 'kiss') Picks.did(this, n);
  };
  P.update = function (dt) {
    const p = G.player;
    if (!this.dormant) Watch.tick();
    if (this.state === 'attack') {
      if (this.name_ === 'slam' && this.stay > 0 && this.ct > 1.21 && this.ct < 1.3) {
        // up there with it, and waiting. The word comes with the blow, not before it
        this.stay -= dt;
        this.ct -= dt;
        if (this.stay <= 0) Snd.play('abbessAtk', { p: this.pos, r: 1.08, top: 0.12 });
      }
    } else {
      this.high = 0;
      if (this.r0) (this.r = this.r0), (this.r0 = 0);
      if (this.has) (this.has = false), p.held && p.held.by === this && p.release(true);
    }
    if (this.high > 0) this.y = this.high * exp(4 * dt);
    if (this.tow > 0) {
      this.tow -= dt;
      const d = this.dist();
      if (!p.dead && d > 1.9) {
        const a = yawOf(p.pos, this.pos), v = 8 * sin((clamp(this.tow, 0, 0.42) / 0.42) * PI) * dt, [x, z] = World.collide(p.pos[0] + sin(a) * v, p.pos[2] + cos(a) * v, p.r, G.zMin, G.zMax, p.pos[1]);
        p.pos[0] = x;
        p.pos[2] = z;
      }
    }
    update.call(this, dt);
  };
  P.special = function (n) {
    special.call(this, n);
    if (n !== 'rosary') return;
    const N = this.phase2 ? 9 : 7;
    this.wreath = Array.from({ length: N }, (_, i) => ({ a: (i / N) * TAU, t: 0, p: this.core(), i }));
    this.wreathT = 0;
    this.flick.v += 6;
    Snd.play('pearls', { p: this.pos, r: 0.85 });
  };
  P.hazards = function (dt) {
    hazards.call(this, dt);
    const W = this.wreath, p = G.player, c = this.col, over = 8.5;
    if (!W || !W.length) return;
    this.wreathT += dt;
    const T = this.wreathT, r = 0.6 + 2.3 * smooth(0, 1.1, T) + 0.25 * sin(T * 1.3), chest = vadd(p.pos, [0, 1.05, 0]), blow = p.clip && p.clip.hit && p.ct >= p.clip.hit[0] && p.ct <= p.clip.hit[1] + 0.03;
    for (const q of W) {
      q.a += dt * 0.85;
      const to = [this.pos[0] + sin(q.a) * r, this.gy + 1.0 + 0.22 * sin(T * 2.1 + q.i * 1.7), this.pos[2] + cos(q.a) * r];
      q.p = vlerp(q.p, to, 1 - exp(-9 * dt));
      const d = vdist(q.p, chest);
      if (blow && d < 1.75 && abs(wrapA(yawOf(p.pos, q.p) - p.yaw)) < 1.1) this.bursts(q);
      else if (T > 0.8 && d < 0.6) {
        if (p.takeHit({ dmg: 9, kind: 'light', foe: null, from: [this.pos[0], q.p[1], this.pos[2]] }) === 'hit') this.bursts(q);
      }
      FX.glows.push({ p: q.p, s: 0.17, c: [1.7, 1.6, 1.75], t: 8 }, { p: q.p, s: 0.5, c: vmul(c, 0.9) });
      if (random() < dt * 9) FX.add({ p: q.p.slice(), v: [0, 0, 0], t: 0, s: 0.07, s1: 0.01, c: vmul(c, 0.7), l: 0.5 });
    }
    this.wreath = W.filter(q => !q.dead);
    if (T < over || this.dead) return;
    // she calls the rest of them up, and sends them
    this.wreath.forEach((q, i) => this.pearls.push({ a: q.a, t: 0, go: 0.6 + i * 0.3, p: q.p, v: [0, 0, 0], s: 1 }));
    this.wreath = [];
    Snd.play('pearls', { p: this.pos });
  };
  P.bursts = function (q) {
    q.dead = 1;
    FX.flash(q.p, 1.2, vmul(this.col, 2), 0.22);
    FX.sparks(q.p, 8, [0, 1, 0], [1.6, 1.7, 1.9], 4);
    Snd.play('pop', { p: q.p, v: 1.1 });
  };
  P.pop = function (p, r) {
    pop.call(this, p, r);
    for (const q of this.wreath || []) if (vdist(q.p, p) < r) this.bursts(q);
  };
  P.clear = function () {
    clear.call(this);
    for (const q of this.wreath || []) FX.dissolve(q.p, 0.1, 4);
    this.wreath = [];
    this.high = 0;
  };
  const dispose = P.dispose;
  P.dispose = function () {
    if (G.player.held && G.player.held.by === this) G.player.release(false);
    dispose.call(this);
  };
  P.die = function () {
    this.has = false;
    if (G.player.held && G.player.held.by === this) G.player.release(true);
    die.call(this);
  };
}

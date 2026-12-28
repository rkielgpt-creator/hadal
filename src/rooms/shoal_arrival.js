// ───────────────────────── Ondrel comes down ─────────────────────────
// The first of the great foes, and the first time anybody sees one. Seven pictures, each with one thing in it: he comes in through the water; a hall far too large for him, and
// nothing in it; what he hears makes him look up; she sinks out of the light; she hangs over the floor, opens her hands, and falls out of the picture; she strikes, seen from
// the floor behind him, and the wave of it pushes him back; her face, and her name. Then the eye goes round him to where the fight is watched from, and it is his.
// Nothing of the music before she has struck. Seen once; whoever comes back after a death gets the short one (Shoal.begin). `skip` leaves everything as it is at the end.
const ARRIVAL = { hers: [0, 0, 93.5], his: 82.6, looks: 1.5, up: 2.45, hangs: 4.8, falls: 6.35, strikes: 7.05, face: 8.2, back: 10.95, end: 12.5 };
Object.assign(Shoal, {
  // through the gate for the first time: where the eye stands t seconds after he has touched the water. It waits for him inside, low, a few steps from where he comes out
  steps(t) {
    const p = G.player;
    if (!this.stepped) {
      // (between two pictures: he stands right before it)
      this.stepped = 1;
      p.pos[0] = 0;
      p.pos[2] = 70.6;
      G.auto = { m: 0.5, y: 0 };
    }
    if (this.stepped === 1 && p.pos[2] > this.GATE + 0.5) {
      this.stepped = 2;
      const z = this.GATE + 0.8;
      for (const [x, k] of [[0, 1], [-0.35, 0.7], [0.4, 0.8]]) FX.crown([x, 0, z + 0.2 * k], 0.5 * k, 1.9 * k, 0.55);
      for (let i = 0; i < 40; i++) FX.add({ p: [rnd(-0.6, 0.6), rnd(0.2, 2.1), z], v: [rnd(-1.2, 1.2), rnd(-0.3, 1.8), rnd(0.8, 3.4)], t: 3, s: rnd(0.008, 0.024), c: [0.4, 0.8, 0.86], l: rnd(0.5, 1), g: 5, d: 0.8 });
      FX.splash([0, 0, z + 0.3], 0.7, 26);
      Snd.play('waterCrown', { p: p.pos, v: 0.6, r: 1.25 });
    }
    const u = smooth(1.15, 3.2, t);
    return { p: [lerp(1.5, 1.9, u), lerp(0.5, 0.85, u), lerp(75.6, 78.2, u)], l: [lerp(-0.1, 0.1, u), lerp(1.25, 1.4, u), max(72.4, p.pos[2])], f: lerp(0.74, 0.66, u), dof: 0.4, dd: 3.6, pk: 1.3 };
  },
  intro(b) {
    const p = G.player,
      A = ARRIVAL,
      hers = A.hers,
      tall = Stage.w < Stage.h;
    this.met = true;
    G.did.met = 1;
    G.cut = true;
    UI.bars(true);
    Snd.music('silence');
    b.pos = hers.slice();
    b.yaw = PI;
    b.home.x = 0;
    // his last steps into the hall
    G.auto = { m: 0.45, y: 0 };
    p.lock = null;
    this.stepped = 0;
    const at = (t, f) => G.after(t, () => b.dead || f()),
      drop = (x, z, h) => (FX.drops([x, 0.02, z], 0.12, 7), R.splash(x, z, 0.35, h));
    at(0.95, () => (G.auto = { m: 0, y: 0 }));
    // something passes over the sea outside, and one drop falls
    at(0.35, () => G.leviathan(34, 96, 0.1, 1.3, 8, 20));
    at(1.15, () => (drop(0.35, p.pos[2] + 2.3, -0.12), Snd.play('dripWet', { p: [0.35, 0, p.pos[2] + 2.3], v: 1.2 })));
    at(A.looks, () => p.mo.startFidget('i_sky'));
    // she is on her way before he sees her: at `hangs` she is down to where she stops, and stays there until `falls`
    at(A.hangs - 3.95, () => b.intro(A.falls - A.hangs));
    at(A.strikes - 4.9, () => Snd.play('descend', {}));
    for (let i = 0; i < 6; i++) at(2.3 + i * 0.42, () => FX.column([hers[0] + rnd(-1.4, 1.4), 0, hers[2] + rnd(-1.2, 1.2)], rnd(0.35, 0.9), 44, [0.18, 0.46, 0.52], 1.7));
    at(A.falls - 0.5, () => Snd.play('abbessWind', { p: b.core(), v: 0.8, r: 0.8, top: 0.45 }));
    at(A.strikes, () => {
      Snd.music('boss');
      Snd.play('wave', { p: hers, v: 1.2 });
      for (let i = 0; i < 9; i++) FX.column([hers[0] + rnd(-1.6, 1.6), 0, hers[2] + rnd(-1.4, 1.4)], rnd(0.3, 0.9), rnd(2.4, 6), [0.3, 0.72, 0.8], rnd(0.5, 1));
      FX.crown(hers, 2.4, 2.6, 0.9);
    });
    // it takes the wave a third of a second to reach him
    at(A.strikes + 0.34, () => {
      p.start('stagger', 20);
      FX.splash([p.pos[0], 0, p.pos[2] + 0.5], 1.1, 34);
      FX.crown([p.pos[0], 0, p.pos[2] + 0.35], 0.7, 1.5, 0.6);
      G.shake(0.9);
      Snd.play('waterCrown', { p: p.pos, v: 1 });
    });
    // she cries out as she unfolds, and then she speaks, quite softly (the story does that, 8.4 s after he has come in), and that is when one learns her name
    at(A.strikes + 0.5, () => Snd.play('abbessCry', { v: 0.9 }));
    at(A.face + 1.2, () => UI.bossName('Ondrel', 'the Hadal Abbess', true));
    at(A.back + 0.1, () => p.mo.startFidget('g_grip', true));
    let shot = -1;
    // cuts happen where nobody looks, so everybody can stand exactly where the next picture wants him
    const enter = k => {
      shot = k;
      if (k === 0) p.pos[2] = max(p.pos[2], 78.6);
      if (k === 4 || k === 6) {
        G.auto = { m: 0, y: 0 };
        p.pos[0] = 0;
        p.pos[2] = k === 4 ? A.his : A.his - 0.75;
        p.yaw = 0;
        if (k === 6 && p.state !== 'move') p.stop(30);
      }
      if (k === 6) {
        // from here on the game's own eye goes along underneath
        G.cam.yaw = yawOf(p.pos, hers);
        G.lockOn(b);
      }
    };
    const eye = t => {
      const k = t < A.looks ? 0 : t < A.up ? 1 : t < A.hangs ? 2 : t < A.falls + 0.36 ? 3 : t < A.face ? 4 : t < A.back ? 5 : 6;
      if (k !== shot) enter(k);
      const H = b.rig ? b.rig.P[5] : [0, 4, hers[2]];
      if (k === 0) {
        // small at the bottom of it, and the ribs going on and on
        const u = smooth(-0.6, 1.9, t);
        return { p: [lerp(-1.5, -1.25, u), lerp(0.42, 0.55, u), lerp(74.4, 75.6, u)], l: [lerp(0.5, 0.4, u), lerp(2.9, 3.6, u), 90], f: tall ? 0.86 : 0.92, pk: 1.25 };
      }
      if (k === 1) {
        // his face, and what is reflected in it
        const u = smooth(A.looks, A.up + 0.2, t);
        return { p: [lerp(1.15, 0.95, u), lerp(1.28, 1.12, u), p.pos[2] + lerp(1.7, 1.45, u)], l: [p.pos[0] - 0.12, p.pos[1] + lerp(1.72, 1.86, u), p.pos[2]], f: 0.52, dof: 0.8, dd: 1.9, pk: 1.35 };
      }
      if (k === 2) {
        // up through the ribs into the light, and she in the middle of it, larger and larger
        const u = smooth(A.up, A.hangs, t), y = b.dormant ? 34 : b.y;
        return { p: [lerp(1.1, 0.7, u), lerp(0.7, 1.2, u), lerp(84.6, 86.6, u)], l: [0, clamp(y + lerp(2.6, 2.4, u), 4, 32), hers[2]], f: lerp(0.46, 0.7, smooth(0.25, 1, u)), pk: tall ? 1.2 : 1.3 };
      }
      if (k === 3) {
        // she hangs there; the eye goes round her a little; then there is nothing but water where she was
        const u = smooth(A.hangs - 0.6, A.falls + 0.4, t), top = (this.high = t < A.falls ? H[1] : this.high);
        return { p: [lerp(2.3, 1.1, u), top - lerp(2.3, 1.6, u), hers[2] - (tall ? 5.4 : 4.7)], l: [0, top - lerp(1.15, 0.85, u), hers[2]], f: lerp(0.7, 0.62, u), dof: 0.5, dd: 4.8, pk: 1.25 };
      }
      if (k === 4) {
        // from the floor behind him. When the wave comes, the eye is pushed back with him
        const w = smooth(A.strikes + 0.3, A.strikes + 0.75, t), u = smooth(A.falls + 0.36, A.face, t);
        p.pos[2] = A.his - 0.7 * w;
        return { p: [lerp(1.75, 1.6, u) * (tall ? 0.42 : 1), lerp(0.38, 0.6, w), A.his - 4.4 - 0.6 * w], l: [lerp(0.35, 0.2, u) * (tall ? 0.3 : 1), lerp(2.7, 2.1, u), hers[2]], f: lerp(0.52, 0.48, u) + 0.05 * w, pk: tall ? 1.55 : 1.3 };
      }
      if (k === 5) {
        // up with her as she unfolds, to her face
        const u = smooth(A.face, A.face + 1.5, t), w = smooth(A.face + 1.4, A.back, t), f = tall ? 1.35 : 1,
          aside = tall ? 0 : 0.8 * u; // held sideways, she stands to the right, and her name on the left of her
        return {
          p: [lerp(1.7, lerp(0.7, -0.35, w), u) + aside * 0.62, lerp(1.0, H[1] - 0.42, u), hers[2] - lerp(5.2, lerp(3.35, 3.0, w), u) * f],
          l: [H[0] * u + aside, lerp(min(H[1], 2.7), H[1] - (tall ? 0.3 : 0.12), u), lerp(hers[2], H[2], u)],
          f: lerp(0.8, 0.56, u),
          dof: 0.35 + 0.45 * u,
          dd: lerp(5, 3.3, u) * f,
          pk: 1.2,
        };
      }
      // round him: his hand on the grip, then past his shoulder, and she beyond it
      const u = smooth(A.back, A.end - 0.2, t);
      return { p: [lerp(1.5, 0.75, u), lerp(0.95, 1.9, u), p.pos[2] + lerp(1.1, -3.4, u)], l: [0, lerp(1.15, 1.9, u), p.pos[2] + 9 * u * u], f: lerp(0.66, 0.84, u), dof: 0.5 * (1 - u), dd: 2, pk: tall ? 1.45 : 1.3 };
    };
    G.cine = {
      t: 0,
      d: A.end,
      out: A.end - A.back - 0.45,
      f: eye,
      skip: () => {
        G.later = [];
        G.auto = null;
        if (p.state !== 'move') p.stop(30);
        p.pos[0] = 0;
        p.pos[2] = max(p.pos[2], A.his - 0.75);
        if (b.dormant) b.intro();
        b.wait = 0;
        b.ct = 7.4;
        b.y = 0;
        b.set('hunt');
        UI.vis('name', 0);
        Snd.music('boss');
      },
      end: () => {
        G.auto = null;
        this.begin(b, false);
      },
    };
  },
});

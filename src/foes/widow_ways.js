// ───────────────────────── the Lantern Widow: what else she does with hands, jaws and a lamp (widow.js) ─────────────────────────
//   gulp     both hands go out for you, as they did for him; and then the jaws. She turns you over in there for a while (chew)
//   bloom    she cups the lamp until it cannot hold any more. Whoever stands by her has it in the face
//   scuttle  aside on all her hands, and in from there
//   pounce   from across the street, skirts and all
//   beckon   does not mind that there is no bridge between you and her. Look away
// Alone, she sees to the wick.
{
  const all = WID_ALL,
    K = (n, d, keys, o) => (WID_MOVES[n] = WID.clip(n, d, WID_ON, keys, o));
  K('gulp', 2.1, [
    [0, all],
    [0.42, { y: 0.1, z: -0.15, pitch: -12, head: [-28, 0], jaw: 38, rod: [-30, -20], L: [0.95, 0.9, 0.7], R: [-0.95, 0.9, 0.7], kL: 1, kR: 1 }],
    [0.82, { y: 0.17, z: -0.24, pitch: -17, head: [-38, 0], jaw: 64, rod: [-42, -26], L: [1.08, 1.04, 0.78], R: [-1.08, 1.04, 0.78], tail: [18, 0] }],
    [0.96, { y: 0, z: 0.26, pitch: 6, head: [-22, 0], jaw: 62, L: [0.4, 0.74, 1.4], R: [-0.4, 0.74, 1.4] }],
    [1.06, { y: -0.05, z: 0.3, pitch: 12, head: [6, 0], jaw: -8, rod: [10, 6], L: [0.24, 0.62, 1.12], R: [-0.24, 0.62, 1.12] }],
    [1.4, { y: -0.06, z: 0.2, head: [10, 6], jaw: -12, L: [0.4, 0.4, 1.0], R: [-0.4, 0.4, 1.0], kL: 0.5, kR: 0.5 }],
    [2.1, all],
  ], { root: [[0, 0], [0.8, -0.22], [1.02, 1.25], [1.14, 1.3]], reach: 0.72, least: 0.3, most: 1.4, stop: 0.05, hit: [[0.92, 1.05]], dmg: 9, kind: 'light', peak: 0.82, swing: 'widowBite', fast: 0.085, trail: false, pact: 1.2, hold: 0.3,
    use: { near: 0, far: 2.4, arc: 0.5, w: 0.8, cost: 28, cool: 14, tags: ['patient', 'punish', 'deny'] }, next: { rakeR: 0.6 }, link: 1.45 });
  K('chew', 3.1, [
    [0, { y: -0.02, z: 0.2, pitch: 4, head: [-6, 0], jaw: 18, rod: [6, 4], L: [0.3, 0.86, 1.05], R: [-0.3, 0.7, 1.05], kL: 1, kR: 1 }],
    [0.3, { y: 0.12, z: 0.04, pitch: -12, head: [-24, 0], jaw: 30, rod: [-14, -10] }],
    ...[0.52, 1.05, 1.58, 2.08].flatMap((t, i) => [
      [t - 0.1, { head: [-26, i % 2 ? 26 : -26], jaw: 38, turn: i % 2 ? 10 : -10, roll: i % 2 ? 6 : -6, y: 0.16 }],
      [t, { head: [-12, i % 2 ? -20 : 20], jaw: 14, turn: i % 2 ? -10 : 10, roll: i % 2 ? -5 : 5, y: 0.04, L: [0.3, 0.9 - 0.1 * (i % 2), 1.0], R: [-0.3, 0.76 + 0.1 * (i % 2), 1.0] }],
    ]),
    [2.3, { y: 0.14, z: -0.16, pitch: -18, head: [-34, 0], jaw: 20, turn: 0, roll: 0 }],
    // and out with you: not him
    [2.44, { y: -0.04, z: 0.3, pitch: 14, head: [4, 0], jaw: 62, rod: [20, 10], L: [0.8, 0.5, 0.9], R: [-0.8, 0.5, 0.9] }],
    [2.7, { jaw: 40, head: [10, 8] }],
    [3.1, all],
  ], { hit: [[2.42, 2.46]], edge: false, dmg: 0, swing: false, holds: true, trail: false, hold: 0, track: 0, peak: 0.05, release: 0.1 });
  K('bloom', 2.4, [
    [0, all],
    [0.4, { y: -0.1, head: [4, 0], jaw: -6, rod: [16, 14], L: [0.5, 0.9, 0.95], R: [-0.5, 0.9, 0.95], kL: 1, kR: 1 }],
    [1.02, { y: -0.24, z: -0.06, pitch: 5, head: [16, 0], jaw: -17, rod: [30, 26], L: [0.17, 0.98, 1.0], R: [-0.17, 0.98, 1.0] }],
    [1.16, { y: -0.27, pitch: 7, head: [18, 0], rod: [32, 28], L: [0.13, 0.96, 0.96], R: [-0.13, 0.96, 0.96] }],
    [1.26, { y: 0.14, z: 0.04, pitch: -14, head: [-32, 0], jaw: 40, rod: [-16, -10], L: [1.05, 1.1, 0.75], R: [-1.05, 1.1, 0.75] }],
    [1.65, { y: 0.1, pitch: -10, head: [-24, 6], jaw: 26, rod: [-10, -6], L: [1.0, 0.8, 0.8], R: [-1.0, 0.8, 0.8] }],
    [2.4, all],
  ], { hit: [[1.2, 1.24]], edge: false, dmg: 0, swing: false, trail: false, hold: 0.25, peak: 1.1, release: 1.1, track: 0.8,
    use: { near: 0, far: 2.4, arc: 3.2, w: 0.75, cost: 22, cool: 13, tags: ['answer', 'stop'], when: m => !(m.f.dark > 0) && !(m.f.drowned > 0), score: m => (abs(m.a) > 1.3 ? 1.8 : 1) } });
  K('scuttle', 1.8, [
    [0, all],
    [0.16, { y: -0.18, pitch: 4, head: [6, 0], jaw: 14, roll: -6 }],
    [0.42, { y: -0.12, roll: 9, turn: -8, head: [0, 10], rod: [-10, -6], tail: [6, 20] }],
    [0.64, { y: 0.06, pitch: -8, roll: -8, turn: 22, head: [-6, -10], jaw: 26, L: [1.0, 1.12, 0.32], kL: 1 }],
    [0.74, { turn: 27, L: [1.06, 1.2, 0.2], kL: 1 }],
    [0.86, { y: -0.05, pitch: 7, roll: 5, turn: -12, L: [0.1, 0.62, 1.5], kL: 1 }],
    [0.95, { turn: -22, L: [-0.42, 0.4, 1.25], kL: 1 }],
    [1.8, all],
  ], { root: [[0, 0], [0.62, 0], [0.9, 2.0]], side: [[0, 0], [0.12, 0], [0.62, 2.1], [0.7, 2.15]], reach: 0.72, stop: 0.1, least: 0.2, most: 1.7, hit: [[0.79, 0.95]], dmg: 15, uses: 'armL', track: 3.4, peak: 0.72, release: 0.76, hold: 0.2,
    use: { near: 0.2, far: 3.6, arc: 0.9, w: 0.95, cost: 18, cool: 7, tags: ['answer', 'catch', 'stop'] }, next: { bite: 0.7, rakeR: 0.8 }, link: 1.1 });
  K('pounce', 2.3, [
    [0, all],
    [0.34, { y: -0.18, z: -0.14, pitch: -2, head: [-8, 0], jaw: 10, rod: [-14, -10], L: [0.66, 0.05, 0.75], R: [-0.66, 0.05, 0.75], tail: [16, 0] }],
    [0.7, { y: -0.3, z: -0.32, pitch: -7, head: [-18, 0], jaw: 24, rod: [-30, -20], tail: [30, 0] }],
    [0.82, { y: 0.34, z: 0, pitch: -26, head: [-20, 0], jaw: 44, rod: [-40, -26], L: [0.7, 1.2, 1.1], R: [-0.7, 1.2, 1.1], kL: 1, kR: 1, tail: [-20, 0] }],
    [1.0, { y: 0.95, pitch: -8, jaw: 52, L: [0.7, 1.5, 1.45], R: [-0.7, 1.5, 1.45] }],
    [1.2, { y: 0.28, pitch: 20, head: [-26, 0], rod: [-10, 0], L: [0.36, 0.4, 1.4], R: [-0.36, 0.4, 1.4] }],
    [1.3, { y: -0.3, z: 0.1, pitch: 14, head: [-4, 0], jaw: 10, rod: [24, 10], L: [0.4, 0.05, 1.2], R: [-0.4, 0.05, 1.2] }],
    [1.6, { y: -0.22, pitch: 8, kL: 0.4, kR: 0.4 }],
    [2.3, all],
  ], { root: [[0, 0], [0.7, -0.35], [0.8, 0], [1.26, 4.3], [1.4, 4.5]], reach: 0.8, least: 0.5, most: 1.5, stop: 0.2, hit: [[1.0, 1.28]], dmg: 23, kind: 'heavy', all4: true, peak: 0.72, release: 0.8, hold: 0.35, track: 1.6,
    use: { near: 2.8, far: 6.4, arc: 0.45, w: 0.72, cost: 28, cool: 14, tags: ['chase', 'opener', 'follows'] }, lands: [[1.28, 1.2, 'widowFall', 0.8]], cues: [{ at: 0.78, snd: 'leap', v: 0.6, r: 0.8 }] });

  const P = Widow.prototype, weapon = P.weapon, onLanded = P.onLanded, over = P.over, call = P.call, standing = P.standing, footing = P.footing, voice = P.voice, onMove = P.onMove;
  P.voice = function (what, m, o) {
    if (what === 'attack' && m && m.name === 'chew') return;
    voice.call(this, what, m, o);
  };
  P.onMove = function (name) {
    onMove.call(this, name);
  };
  const perform = P.perform;
  P.perform = function (name, o) {
    this.goesTo = name === 'scuttle' ? (abs(Habits.side) > 0.3 && random() < this.mind.wit() ? sign(Habits.side) : random() < 0.5 ? 1 : -1) * clamp((this.dist() + 0.9) / 3, 0.45, 1) : 1;
    return perform.call(this, name, o);
  };
  // aside, her feet go with her
  P.pace = function () {
    const m = this.clip, v = [this.v[0] + this.push[0] * 0.8, this.v[1] + this.push[1] * 0.8];
    if (this.state !== 'attack' || !m || !m.side) return v;
    const w = ((m.sideAt(this.ct + 0.02) - m.sideAt(this.ct)) / 0.02) * this.sideK;
    return [v[0] + cos(this.yaw) * w, v[1] - sin(this.yaw) * w];
  };
  P.footing = function (m) {
    if (m.name !== 'pounce' || this.ct < 0.78 || this.ct > 1.26) return footing.call(this, m);
    const y = max(0, this.p('y'));
    return WID_HOMES.map((h, i) => [h[0] * 0.85, y * 0.9 + 0.12, h[1] * 0.8 + (i > 1 ? -0.25 : 0.1), 0, 0.5]);
  };
  P.weapon = function (m, i) {
    const K = this.sk, p = K.P;
    if (m.name === 'gulp') return [K.attach(3, [0, 0.8, 0.1]), K.attach(3, [0, 0.74, 0.72]), 0.42];
    if (m.all4) return [[p[11], K.attach(12, [0.75, 0.04, 0.72]), 0.17], [p[14], K.attach(15, [-0.75, 0.04, 0.72]), 0.17], [K.attach(3, [0, 0.76, 0.12]), K.attach(3, [0, 0.72, 0.62]), 0.34]];
    return weapon.call(this, m, i);
  };
  P.onLanded = function (m, i) {
    if (m.name !== 'gulp' || G.player.dead) return onLanded && onLanded.call(this, m, i);
    if (this.grips({ at: () => this.sk.attach(3, [0, 0.98, 0.52]), dur: 2.6, need: 8 })) this.perform('chew', { sure: true, wind: 1, hold: 0, rec: 1 });
  };
  P.over = function (P_, dt) {
    over.call(this, P_, dt);
    const m = this.clip, p = G.player;
    if (this.state !== 'attack' || !m) return;
    if (m.name === 'chew') {
      [0.52, 1.05, 1.58, 2.08].forEach((t, i) =>
        this.at(t, 'chew' + i, () => {
          if (!this.holding) return;
          Snd.play('widowBite', { p: this.pos, v: 0.6, r: rnd(0.85, 1) });
          p.takeHit({ dmg: 5.5 * (this.might || 1), kind: 'light', foe: this, parry: false, from: this.pos });
        }),
      );
      this.at(2.4, 'out', () => {
        if (!this.holding) return;
        const d = dirY(this.yaw);
        p.release(false);
        p.inv = 0;
        p.aloft = false;
        p.goT = 0.6;
        p.takeHit({ dmg: 6 * (this.might || 1), kind: 'slam', foe: this, parry: false, from: this.pos });
        FX.splash(vadd(p.pos, [0, 1, 0]), 0.5, 10);
        p.v[0] = d[0] * 4;
        p.v[1] = d[2] * 4;
      });
    } else if (m.name === 'bloom') {
      const k = smooth(0.2, 1.1, this.ct) * (this.ct < 1.2 ? 1 : 0), q = this.sk.P[9];
      this.flare = max(this.flare, 1.7 * k * (0.85 + 0.15 * sin(this.ct * (20 + 40 * k))));
      if (k > 0.05) {
        FX.glows.push({ p: q, s: 0.8 * k, c: vmul([1.9, 0.9, 0.28], k), t: 6, r: this.sway.t });
        Snd.run(this, 'widowLure', q, 1.6 * k, 0.9 + 0.7 * k);
      }
      this.at(1.2, 'burst', () => {
        Snd.play('widowLight', { p: this.pos, v: 1 });
        FX.flash(q, 3.2, [2.8, 1.35, 0.45], 0.28);
        FX.dome(q, 4.4, [1.9, 0.9, 0.3], 0.45);
        G.shake(0.35);
        this.lampK = 0.25;
        if (this.dist() < 2.1 && abs(p.pos[1] - this.pos[1]) < 2) p.takeHit({ dmg: 17 * (this.might || 1), kind: 'heavy', foe: this, parry: true, from: this.pos });
      });
    }
  };
  // whoever goes to the light does not look where he puts his feet
  P.call = function (dt) {
    const p = G.player, x = p.pos[0], z = p.pos[2];
    call.call(this, dt);
    if (this.ct < 1.2 || this.ct > 2.6 || p.dead || p.aloft || p.wish > 0.5) return;
    const see = cos(wrapA(yawOf(p.pos, this.pos) - p.yaw)), b = Place.brink();
    if (see < 0.6 || !b || b.d > 0.9 || b.y > 12 || this.dist() < 1.7) return;
    const a = yawOf(p.pos, this.pos);
    if (sin(a) * b.n[0] + cos(a) * b.n[1] < 0.6) return;
    p.goT = 0.5;
    p.v[0] = sin(a) * 2.2;
    p.v[1] = cos(a) * 2.2;
    void x, z;
  };
  // the wick wants looking after. One hand goes up to it, it burns up, and she looks along the street
  P.standing = function (B, dt) {
    standing.call(this, B, dt);
    if (this.roused || this.dead || this.dark > 0) return void (this.trimT = 0);
    this.trimT = this.trimT ? this.trimT - this.dt : rnd(4, 14);
    if (this.trimT <= 0) this.trimT = rnd(9, 22);
    const t = 3 - this.trimT, k = smooth(0, 0.9, t) * (1 - smooth(2.3, 3, t)), at = (n, i = 0) => WID.at(n, i), put = (n, i, v) => (B[at(n, i)] = lerp(B[at(n, i)], v, k));
    this.watches = damp(this.watches || 0, this.trimT > 3 ? this.sway.n(21, 0.12) : 0, 1.4, this.dt);
    B[at('head', 1)] += 0.5 * this.watches;
    if (k < 0.01) return;
    ['L', 'kL'].forEach(n => (n === 'L' ? [0.1, 1.02, 0.95].forEach((v, i) => (B[at(n, i)] = v)) : (B[at(n)] = k)));
    put('rod', 0, 0.44);
    put('rod', 1, 0.4);
    put('head', 0, -0.05);
    if (t > 1 && t < 2.2) this.flare = max(this.flare, 0.35 + 0.2 * sin(t * 21));
  };
}

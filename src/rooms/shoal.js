// ───────────────────────── what happens on the Shoal: the first lessons, the hermit under his bell, the gate of water, Ondrel ─────────────────────────
const Shoal = {
  stage: undefined, // 0 once the player may walk
  arena: false, // past the gate
  parting: false, // the water of the gate stands open
  silent: false, // the hermit's bell has rung its last
  met: false, // Ondrel has been seen coming down
  fight: false,
  GATE: 71.2,
  // ───── who and what is where
  enter() {
    Object.assign(this, { stage: undefined, arena: false, parting: false, fight: false, met: !!G.did.met, passed: false });
    this.silent = !!G.slain.hermit;
    this.beyond = false;
    this.jaw = null;
    this.gateway();
    // everyone here stands here once
    const put = (key, id, o) => G.spawnFoe(id, { key, once: true, ...o });
    this.c1 = put('c1', 'chorister', { x: 1.7, z: 18.5, sleep: 1, trig: 8.0, only: 'reap', slow: 1.5, hp: 88, maxHp: 88 });
    // these sing to each other until they notice you
    this.c2 = put('c2', 'chorister', { part: 'tenor', x: -1.3, z: 34.5 });
    this.c3 = put('c3', 'chorister', { part: 'treble', x: 2, z: 41 });
    this.c4 = put('c4', 'chorister', { part: 'bass', x: -1.6, z: 43.5 });
    this.hermit = put('hermit', 'hermit', { x: 0, z: 55.5 });
    this.ondrel = put('ondrel', 'abbess', { x: 0, z: 96 });
    const lamp = z => World.statics.filter(s => s.name === 'beacon').reduce((m, s) => (!m || abs(s.c[2] - z) < abs(m.c[2] - z) ? s : m), null);
    G.addBeacon({ id: 'shoal.first', name: 'The first fathom', p: [0.62, 0.26, 3.5], s: lamp(3.5), at: { p: [0, 0, 1.2], yaw: 0, cam: 0 } });
    this.last = G.addBeacon({
      id: 'shoal.bell',
      name: 'Under the silent bell',
      p: [-3.9, World.height(-3.9, 66) + 0.02, 66],
      s: lamp(66),
      at: { p: [-2.4, 0, 64.2], yaw: 0.55, cam: 0.35 },
    });
    this.gate = { k: 0, m: m4trs([0, 0, 72], Q()), r0: 5.3, r1: 0, h: 6.8, c: [0.24, 0.62, 0.68], t: 0, keep: true, a: 1 };
    FX.surf.push(this.gate);
    G.offer({
      p: [0, 0, 70.6],
      over: 1,
      near: p => abs(p.pos[2] - 70.6) < 1.7 && abs(p.pos[0]) < 2.6 && p.pos[2] < 72.4,
      text: () => (!G.slain.ondrel && this.last.on && !this.arena && !this.fight ? 'Part the water' : null),
      run: () => this.pass(),
      face: false,
    });
    this.off = [Bus.on('kill', e => this.killed(e.foe)), Bus.on('boss', e => this.great(e))];
    this.bounds();
  },
  leave() {
    for (const f of this.off || []) f();
    this.off = null;
    this.c1 = this.c2 = this.c3 = this.c4 = this.hermit = this.ondrel = null;
  },
  start: () => ({ p: [0, 0, 1.2], yaw: 0, cam: 0 }),
  place() {
    return this.silent ? 'Under the silent bell' : 'Shoal of the First Fathom';
  },
  busy() {
    return (this.arena && !this.down('ondrel')) || this.parting || this.fight;
  },
  // after a death everyone is back in place, the living and the gate with them
  again() {
    this.arena = this.parting = this.fight = false;
    this.bounds();
  },
  load() {
    this.stage = 0;
  },
  save: () => ({}),
  resumed() {
    if (this.down('ondrel') && !this.beyond) this.pointOut();
  },
  // is this one of ours up and about? (the lessons ask)
  up(k) {
    return !!(this[k] && G.awake(this[k].foe));
  },
  down(k) {
    return !this[k] || this[k].dead;
  },
  // The current may carry the player round the keeper, without counting her
  // as defeated. That route returns via its own beacon until the seal lifts.
  placed() {
    const [x, , z] = G.player.pos;
    this.beyond = !!World.realm && (World.at(x, z)?.id > 0 || z > 114);
    this.stage = 0;
    this.arena = this.fight = this.parting = false;
    this.bounds();
  },
  // The gate in front of the jaw, for whoever has gone past Ondrel's house and would come in from behind. Into open country the road runs out on a tongue of rock
  // with water on either hand: there it stands across the whole of the tongue
  gateway() {
    const door = World.baseNode?.doors[0], v = World.realm?.v || 1;
    if (!door || (this.jaw && this.jaw.v === v)) return;
    const was = this.jaw, k = v === 2 ? 6.5 : 0;
    this.jaw = G.addCurtain({ p: [door.ex + door.ux * k, door.y + k * 0.2, door.ez + door.uz * k], yaw: door.yaw, w: v === 2 ? 7.5 : door.w + 1, manual: true, v });
    if (was) this.jaw.shut(was.closed), was.remove();
  },
  bounds() {
    this.gateway();
    // with Ondrel gone nothing is shut any more
    const free = this.goesOn && this.down('ondrel');
    G.zMax = free || this.beyond ? 1e9 : this.arena || this.parting ? 111 : this.silent ? this.GATE : 64.6;
    // The road may turn back on itself. Only seal the mouth of the jaw,
    // never a whole latitude through the generated rooms.
    if (this.jaw) this.jaw.shut(this.beyond && !free);
    if (this.arena) this.sill = clamp(G.player.pos[2], this.sill || 72.5, 77.5);
    else this.sill = 0;
    G.zMin = free || this.beyond ? -1e9 : this.arena ? this.sill : -4.5;
  },
  tick(dt) {
    const p = G.player;
    this.gate.a = damp(this.gate.a, G.slain.ondrel ? 0 : this.parting ? 0.15 : 1, 3, dt);
    if (G.mode !== 'play') return;
    this.bounds();
    if (!this.beyond && this.stage === 0 && p.pos[2] > 26 && !G.did.lv) {
      G.did.lv = 1;
      G.leviathan(p.pos[0] + 34, p.pos[2] + 26, 0.2, 1.15, 8, 22);
      G.shake(0.2);
    }
  },
  pace: 7, // how fast the picture follows mood(), which is smooth already
  // the air follows Ondrel: red when her mask opens, clear and green as she comes apart; inside the ribs it is darker
  mood(l) {
    if (G.wide()) return; // open country has its own air, whoever was left alive behind him
    const b = this.ondrel && this.ondrel.foe,
      k = b ? b.p2 * (1 - (b.disv || 0)) : 0,
      dis = b ? (b.dead ? smooth(3, 7, b.deadT) : 0) : this.down('ondrel') ? 1 : 0,
      m = smooth(73, 80, G.player.pos[2]) * (1 - dis);
    l.LC = vlerp(vlerp(l.LC, [2.9, 1.35, 1.45], k), [3.6, 4.6, 4.2], dis);
    l.fogA = vlerp(l.fogA, [0.01, 0.0044, 0.007], k);
    l.fogB = vlerp(vlerp(l.fogB, [0.072, 0.021, 0.028], k), [0.045, 0.125, 0.125], dis);
    l.ringC = vlerp(l.ringC, [1.25, 0.16, 0.14], k);
    l.ambU = vlerp(l.ambU, [0.2, 0.115, 0.135], k);
    l.god = lerp(l.god, 1.5, dis);
    if (m > 0) {
      l.LC = vmul(l.LC, lerp(1, 0.74, m));
      l.fogB = vmul(l.fogB, lerp(1, 0.38, m));
      l.fogD = lerp(l.fogD, 0.0165, m);
      l.fogA = vmul(l.fogA, lerp(1, 0.62, m));
      l.ambU = vmul(l.ambU, lerp(1, 0.6, m));
      l.god *= lerp(1, 1.25, m);
    }
  },
  // ───── word of the fights
  killed(f) {
    if (f.spot === this.hermit) {
      UI.banner('The bell is silent', 3.2);
      Snd.music('explore');
      Snd.play('felled', {});
      this.silent = true;
    }
    if (f.spot === this.ondrel) this.ended(f);
  },
  great({ foe, phase }) {
    if (foe.spot === this.hermit && phase === 'start') Snd.music('hermit');
    if (foe.spot === this.ondrel && phase === 'phase') this.turned(foe);
  },
  // ───── the title: the knight kneels before the first beacon
  title() {
    const p = G.player;
    p.reset([0, 0, 0.9], 0, 'kneel');
    p.pos[2] = 0.9;
    G.cam.yaw = 0;
    G.cine = {
      t: 0,
      d: 1e9,
      f: t => {
        const a = sin(t * 0.06) * 0.34 - 0.12,
          D = 5.0 + 0.5 * sin(t * 0.09),
          asp = Stage.w / Stage.h;
        return asp < 1
          ? { p: [sin(a) * -5.6, 0.95 + 0.1 * sin(t * 0.11), 0.9 - cos(a) * 5.6], l: [sin(a) * 0.4, 2.28, 4.5], f: 0.86, pk: 1.32 }
          : { p: [sin(a) * -D + 0.5, 0.78 + 0.12 * sin(t * 0.11), 0.9 - cos(a) * D], l: [1.35, 2.25, 4.2], f: 0.84, dof: 0.35, dd: 5.5 };
      },
    };
    G.leviathan(48, 40, 0.25, 1.05, 5.5, 30);
  },
  // the first descent begins: he rises
  open() {
    const p = G.player,
      s0 = G.lastCam;
    G.cut = true;
    Snd.music('explore');
    UI.bars(true);
    G.cam.yaw = 0;
    G.cam.pitch = 0.12;
    G.cam.f = [0, 1.5, 0.9];
    G.cine = {
      t: 0,
      d: 7.4,
      out: 1.9,
      f: t => {
        const u = smooth(0, 3.0, t),
          v = smooth(2.8, 7, t),
          a = lerp(-2.6, -1.9, u) - v * 0.9;
        const P1 = [sin(a) * lerp(2.3, 1.9, u), lerp(1.0, 1.25, u), 0.9 + cos(a) * -lerp(2.3, 1.9, u) * -1];
        const q = p.rig.P[5];
        const w = smooth(0, 1.2, t);
        return {
          p: vlerp(s0.pos, vlerp(P1, [-1.4, 2.0, -3.4], v), w),
          l: vlerp(s0.look, vlerp([q[0], q[1] - 0.02, q[2]], [0, 2.4, 9], v), w),
          f: lerp(0.62, 0.84, v),
          dof: 1 - v,
          dd: 2.1,
        };
      },
      skip: Opt.get('risen')
        ? () => {
            G.later.length = 0;
            if (p.state === 'kneel') p.start('rise', 10);
          }
        : null,
      end: () => {
        G.cut = false;
        UI.bars(false);
        UI.hud(true);
        this.stage = 0;
        Opt.set('risen', 1);
      },
    };
    G.after(0.3, () => UI.say('One night, the sea rose into the sky and stayed there.', 2.9));
    G.after(3.4, () => UI.say('The sea floor has been dry ever since.', 2.1));
    // Let the title settle before the first voice on the line.
    G.after(5.6, () => {
      const r = Regions.get('shoal');
      UI.place(r.name, r.sub);
    });
    G.after(3.3, () => {
      p.start('rise', 8);
    });
    G.after(1.2, () => G.leviathan(40, 34, 0.1, 1.1, 8, 22));
  },
  // ───── through the gate of rising water
  pass() {
    const p = G.player,
      a = p.pos.slice(),
      first = !this.met;
    G.cut = true;
    this.parting = true;
    this.arena = false;
    this.bounds();
    UI.bars(true);
    G.unlock();
    Snd.play('part', {});
    G.auto = { m: 0, y: 0 };
    p.turnTowards(0, 0.5);
    for (let i = 0; i < 26; i++)
      FX.add({
        p: [rnd(-1.6, 1.6), rnd(0.2, 4), 72],
        v: [rnd(-1, 1), rnd(1, 5), rnd(-1, 1)],
        t: 3,
        s: rnd(0.01, 0.03),
        c: [0.3, 0.7, 0.75],
        l: 1.4,
        g: 2,
        d: 0.8,
      });
    G.after(0.35, () => {
      G.auto = { m: 0.5, y: yawOf(p.pos, [0, 0, 80]) };
    });
    G.cine = {
      t: 0,
      d: 2.9,
      out: first ? 0 : 1.1, // she has been seen coming down: the eye goes straight on to him
      f: t => {
        const z = lerp(a[2] - 2.2, 76.5, smooth(0, 2.9, t));
        return {
          p: [lerp(1.6, 2.2, t / 3), 1.5, lerp(a[2] - 3.0, 74.2, smooth(0.2, 2.9, t))],
          l: [0, 1.7 + smooth(1.4, 2.9, t) * 2.0, z + 5],
          f: 0.84,
        };
      },
      end: () => {
        this.parting = false;
        G.auto = null;
        this.arena = true;
        G.cam.yaw = 0;
        this.meet(first);
      },
    };
  },
  // she may still be on her way down the wire; nobody is asked to fight an empty room
  meet(first) {
    const b = this.ondrel.foe;
    if (!b) {
      G.after(0.25, () => this.meet(first));
      return;
    }
    first ? this.intro(b) : this.begin(b, true);
  },
  intro(b) {
    const p = G.player;
    this.met = true;
    G.did.met = 1;
    G.cut = true;
    UI.bars(true);
    p.yaw = 0;
    Snd.music('silence');
    b.pos = [0, 0, 97];
    b.yaw = PI;
    b.home.x = 0;
    G.after(0.4, () => {
      G.leviathan(38, 104, 0.12, 1.25, 9, 20);
    });
    G.after(1.5, () => {
      b.intro();
      Snd.play('descend', {});
      Snd.music('boss');
      for (let i = 0; i < 5; i++) G.after(i * 0.5, () => FX.column([rnd(-1, 1), 0, 97 + rnd(-1, 1)], rnd(0.4, 1.1), 44, [0.2, 0.5, 0.56], 1.6));
    });
    // she comes down hard 4.9 s after this (Abbess, state 'intro')
    G.after(7.2, () => {
      UI.bossName('Ondrel', 'the Hadal Abbess');
      Snd.play('abbessCry', { v: 1 });
    });
    G.cine = {
      t: 0,
      d: 10.8,
      out: 1.4,
      f: t => {
        if (t < 6.4) {
          const u = smooth(0, 6.4, t),
            y = b.dormant ? 34 : b.y + 3.2;
          return { p: [lerp(3.4, 1.6, u), lerp(1.1, 0.9, u), lerp(80, 86.5, u)], l: [0, clamp(y, 3.2, 24), 98], f: lerp(1.0, 0.78, u), pk: 1.35 };
        }
        const v = smooth(6.4, 8.0, t),
          w = smooth(8.4, 10.8, t);
        return {
          p: vlerp(vlerp([1.6, 0.9, 86.5], [0.75, 3.5, 93.2], v), [-0.55, 4.05, 93.6], w),
          l: vlerp([0, 3.6, 97], [0, 4.25, 97], v),
          f: lerp(0.78, 0.58, v),
          dof: v * 0.8,
          dd: 3.7,
          pk: 1.25,
        };
      },
      skip: () => {
        G.later = [];
        if (b.dormant) b.intro();
        b.ct = 7.4;
        b.y = 0;
        b.set('hunt');
        UI.vis('name', 0);
        Snd.music('boss');
      },
      end: () => this.begin(b, false),
    };
  },
  begin(b, again) {
    G.cut = false;
    UI.bars(false);
    UI.hud(true);
    if (again) {
      b.pos = [0, 0, 99];
      b.yaw = PI;
      b.intro();
      b.ct = 4.4;
      b.y = 0.4;
      Snd.music('boss');
    }
    this.fight = true;
    if (b.state === 'intro' && !again) {
      b.set('hunt');
      b.y = 0;
      b.cool = 1.4;
      b.blend.switch(4);
    }
    G.cam.yaw = yawOf(G.player.pos, b.pos);
    this.arena = true;
    G.bossBegin(b);
    G.lockOn(b);
    if (!again) UI.hintOnce('boss', 6);
  },
  // her mask opens
  turned(b) {
    const p = G.player;
    G.cut = true;
    UI.bars(true);
    G.unlock();
    p.inv = 9;
    if (p.state !== 'move' && !p.dead) p.stop(8);
    Snd.music('hush');
    Snd.play('abbessCry', { v: 0.9, r: 0.8 });
    const y = yawOf(b.pos, p.pos);
    G.after(1.8, () => G.leviathan(b.pos[0] + 34, b.pos[2] + 10, 0.15, 1.35, 10, 18));
    G.after(2.95, () => Snd.music('boss2'));
    G.after(4.6, () => {
      p.healT = max(p.healT || 0, min(45, p.maxHp - p.hp));
      p.flask = min(p.maxFlask, p.flask + 1);
      UI.healPulse();
      FX.embers(p.body.flame || p.pos, 26, 2);
    });
    const s0 = G.lastCam;
    G.cine = {
      t: 0,
      d: 6.6,
      out: 1.3,
      f: t => {
        const u = smooth(0, 1.0, t),
          v = smooth(3.55, 4.35, t),
          f = [sin(y), 0, cos(y)],
          s = [cos(y), 0, -sin(y)],
          H = b.rig.P[5],
          tl = Stage.w < Stage.h,
          c = vadd(
            vadd(b.pos, vmul(f, lerp(3.2, 2.5, smooth(0.6, 2.9, t)) + 0.5 * smooth(2.95, 3.2, t) + (tl ? 0.9 : 0))),
            vmul(s, tl ? -0.45 : 0.55),
          ),
          w = vadd(vadd(b.pos, vmul(f, 9.5)), vmul(s, -1.6));
        return {
          p: vlerp(s0.pos, vlerp([c[0], H[1] - 0.62, c[2]], [w[0], 1.1, w[2]], v), u),
          l: vlerp(s0.look, vlerp([H[0], H[1] - 0.02, H[2]], [b.pos[0], 3.9, b.pos[2]], v), u),
          f: lerp(0.62, 0.86, v),
          dof: (1 - v) * 0.7,
          dd: 3.2,
          pk: 1.3,
        };
      },
      end: () => {
        G.cut = false;
        UI.bars(false);
        UI.hud(true);
        if (!p.dead) G.lockOn(b);
      },
    };
  },
  // Set to true once a road leads on from here: then the level gives the player back after Ondrel instead of closing the book
  get goesOn() {
    return !!World.realm && !!Rooms.defs['shoal.past'];
  },
  pointOut() {
    UI.note({ title: 'Beyond the Jaw', text: 'The road goes on through the broken jawbone, on the far right of Ondrel’s house. Follow the lamps.', secs: 9 });
  },
  onward() {
    G.cine = null;
    this.arena = false;
    this.bounds();
    G.frame(false);
    this.pointOut();
    G.player.inv = 1;
    Snd.music('explore');
    Bus.emit('onward', { region: 'shoal' });
  },
  ended(b) {
    const p = G.player;
    G.cut = true;
    p.inv = 99;
    G.later.length = 0;
    UI.bars(true);
    this.fight = false;
    Snd.music('silence');
    Snd.play('abbessDie', {});
    G.slowmo(0.25, 1.2);
    if (p.state !== 'move') G.after(0.5, () => p.stop(6));
    const y = yawOf(b.pos, p.pos),
      s0 = G.lastCam;
    G.after(3.0, () => {
      Snd.play('ascend', {});
      Snd.music('end');
    });
    G.after(6.6, () => {
      UI.victory('The Abbess sleeps');
      Snd.play('felled', { v: 1.2 });
    });
    G.after(12.5, () => (this.goesOn ? this.onward() : G.finish()));
    G.cine = {
      t: 0,
      d: 1e9,
      f: t => {
        const u = smooth(0, 1.6, t),
          v = smooth(2.5, 9, t),
          H = b.gone ? [b.pos[0], 9, b.pos[2]] : b.rig.P[5],
          f = [sin(y + v * 0.8), 0, cos(y + v * 0.8)],
          c = vadd(b.pos, vmul(f, lerp(4.6, 8.5, v)));
        return {
          p: vlerp(s0.pos, [c[0], lerp(2.4, 1.1, v), c[2]], u),
          l: vlerp(s0.look, [H[0], min(H[1], 9) - 0.3 + v * 1.2, H[2]], u),
          f: lerp(0.72, 0.9, v),
          pk: 1.3,
        };
      },
    };
  },
};
Regions.defs.shoal.script = Shoal;

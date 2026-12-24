// test bot: walks the level and fights; call bot(dt) before each G.update
const Bot = { wp: [[-1.2, 3.6], [-.6, 7], [0, 12], [0, 17], [0, 26], [0, 33], [0, 44], [0, 50], [-3, 62], [-2.6, 64.6], [0, 68.5], [0, 71]], i: 0, god: true, skill: .8, log: [], t: 0,
  tick() {
    const p = G.player, K = Input.keys; for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) K[k] = 0; Input.hv = false; if (G.mode !== 'play' || G.cut || p.dead) return; if (this.god && p.hp < 40) p.hp = 60; this.t++;
    const go = (x, z) => { const y = wrapA(yawOf(p.pos, [x, 0, z]) - G.cam.yaw); if (cos(y) > .38) K.KeyW = 1; if (cos(y) < -.38) K.KeyS = 1; if (sin(y) > .38) K.KeyA = 1; if (sin(y) < -.38) K.KeyD = 1; };
    if (G.useA && /Kindle|Part/.test(G.useA)) { Input.push('use'); return; } const f = G.foes.filter(f => !f.dead && !f.dormant && f.state !== 'sleep' && dist2(f.pos, p.pos) < 14).sort((a, b) => dist2(a.pos, p.pos) - dist2(b.pos, p.pos))[0];
    if (f) { if (p.lock !== f) G.lockOn(f); const d = dist2(f.pos, p.pos) - f.r - p.r; const h = f.clip && f.clip.hit, hs = h ? (h[0][0] !== undefined ? h[0][0] : h[0]) : null; const inc = f.state === 'attack' && hs !== null && f.ct > hs - .22 && f.ct < hs - .06 && d < 3.5; if (inc && p.can('flare') && !this.par) { this.par = 1; if (random() < this.skill) Input.push(random() < .55 ? 'flare' : 'roll'); return; } if (f.state !== 'attack') this.par = 0; if (d > (f.r > .8 ? .9 : 1.1)) go(f.pos[0], f.pos[2]); else if (this.t % 9 === 0 && p.st > 20 && (p.state === 'move' || p.can('atk'))) Input.push(random() < .16 ? 'heavy' : 'atk'); return; }
    const w = this.wp[this.i]; if (!w) return; if (hypot(w[0] - p.pos[0], w[1] - p.pos[2]) < .8) { this.i++; return; } go(w[0], w[1]);
  } };

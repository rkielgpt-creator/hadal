// the part of tools/duel.mjs that runs inside the game's own scope: the ring, the thumbs, the book-keeping
{
  World.height = () => 0;
  World.solids = [];
  World.flames = World.flames || [];
  World.collide = (x, z, r) => {
    const d = hypot(x, z),
      m = 11 - (r || 0.3);
    return d > m ? [(x / d) * m, (z / d) * m] : [x, z];
  };
  FX.q = 0.2;
  G.init(__P);
  G.lights = G.atmos = G.stepBeacons = G.stepOffers = () => {};
  G.script = {};
  const DO = __A,
    SLOW = +DO.slow,
    MISS = +DO.miss,
    Sum = {};
  const add = (k, v = 1) => (Sum[k] = (Sum[k] || 0) + v),
    list = (k, v) => (Sum[k] = Sum[k] || []).push(v);
  const HC_ALL = f =>
    typeof window[(f.def.id || '').toUpperCase()] === 'object' ? window[(f.def.id || '').toUpperCase()] : f.clips || (f.def && f.def.clips) || {};
  // a person sees a thing, and SLOW later the thumb moves
  const Thumbs = {
    seen: null,
    todo: [],
    plan: null,
    reset() {
      this.todo = [];
      this.plan = null;
      this.t = 0;
      this.rest = 0;
      this.left = 0;
      this.go = 0;
      this.side = 1;
      this.wasAt = null;
    },
    later(s, f) {
      this.todo.push([this.t + s, f]);
    },
    press(a) {
      const p = G.player,
        f = p.lock || G.foes.find(f => !f.dead);
      add('press ' + a);
      if (f && (a === 'atk' || a === 'heavy')) p.__at = dist2(f.pos, p.pos) - f.r - p.r;
      Input.push(a);
    },
    step(dt) {
      this.t += dt;
      const due = this.todo.filter(x => x[0] <= this.t);
      this.todo = this.todo.filter(x => x[0] > this.t);
      for (const [, f] of due) f();
      const I = Input.I,
        p = G.player,
        st = DO.style;
      I.mag = 0;
      I.run = I.heavyHeld = I.castHeld = false;
      if (p.dead || G.cut) return;
      const near = G.foes.filter(f => !f.dead && !f.dormant).sort((a, b) => dist2(a.pos, p.pos) - dist2(b.pos, p.pos));
      const f = (p.lock && !p.lock.dead && p.lock) || near[0];
      if (!f) return;
      const d = dist2(f.pos, p.pos) - f.r - p.r,
        to = yawOf(p.pos, f.pos),
        move = (y, m = 1, run) => ((I.yaw = y), (I.mag = m), (I.run = !!run));
      // a blow is coming: whoever is near enough and has begun one that lands within half a second
      for (const e of near) {
        const h = e.clip && e.clip.hit,
          hs = h && h.length ? (h[0][0] !== undefined ? h[0][0] : h[0]) : null,
          k = e.state === 'attack' && hs !== null ? e.clip : null;
        if (k && this.saw !== e.ct && e.ct < hs && e.__told !== k && dist2(e.pos, p.pos) < 4.6) {
          e.__told = k;
          const left = hs - e.ct;
          add('told');
          if (random() > MISS) {
            const wait = max(SLOW, left - 0.13) + rnd(-0.035, 0.035);
            if (st === 'mash') continue;
            if (st === 'ward' || (st === 'mix' && random() < 0.4)) this.later(max(SLOW, left - 0.1) + rnd(-0.04, 0.04), () => this.press('flare'));
            else
              this.later(wait, () => {
                this.dodge = { t: 0.1, y: yawOf(p.pos, e.pos) + (random() < 0.6 ? (random() < 0.5 ? 1 : -1) * 1.3 : PI) };
                this.press('roll');
              });
            this.left = 0;
            this.rest = max(this.rest, wait + 0.15);
          }
        }
        if (e.state !== 'attack') e.__told = null;
      }
      if (this.dodge) {
        move(this.dodge.y, 1);
        if ((this.dodge.t -= dt) <= 0) this.dodge = null;
        return;
      }
      if (this.rest > 0) {
        this.rest -= dt;
        if (d < 2.4) move(to + PI * 0.6 * this.side, 0.6);
        return;
      }
      if (this.hold > 0) {
        this.hold -= dt;
        I.heavyHeld = true;
        return;
      }
      const open = f.open > 0,
        want = st === 'heavy' ? 1.7 : 1.35;
      if (d > want) {
        if (st === 'cast' && d > 2.6 && d < 7.5 && p.state === 'move' && !this.cast) {
          this.cast = 1;
          this.press('cast');
          this.later(1.8, () => (this.cast = 0));
          return;
        }
        if (st === 'mix' && d > 3.5 && d < 7 && p.state === 'move' && random() < dt * 0.35) return this.press('cast');
        move(to, 1, d > 4.5);
        if (st === 'mix' && d < 2.6 && d > 1.8 && p.sp > 4 && random() < dt * 6) (this.press('atk'), (this.rest = 0.5));
        return;
      }
      if (p.st < 18) {
        move(to + PI * 0.8, 0.8);
        this.rest = 0.5;
        return;
      }
      if (!this.left && !this.go) {
        this.left = open ? 1 : 1 + ((random() * 3) | 0);
        this.gap = 0;
      }
      if ((this.gap -= dt) <= 0) {
        const heavy = st === 'heavy' || (st === 'mix' && random() < 0.2);
        this.press(open ? 'atk' : heavy ? 'heavy' : 'atk');
        if (heavy && !open && random() < 0.4) this.hold = rnd(0.2, 0.8);
        this.gap = rnd(0.24, 0.42);
        if (--this.left <= 0) {
          this.rest = st === 'mash' ? 0 : rnd(0.35, 1.0);
          this.side = random() < 0.5 ? 1 : -1;
        }
      }
    },
  };
  // ───── book-keeping
  let cur = null;
  const oStrike = Player.prototype.begin;
  Player.prototype.begin = function (n, ...r) {
    const f = this.lock || G.foes.find(f => !f.dead);
    const out = oStrike.call(this, n, ...r);
    const c = HC[n];
    if (cur && cur.want && !cur.hit) {
      add('missed ' + cur.n);
      if (DO.log) console.log(`   ${cur.t.toFixed(2)} ${cur.n} missed: gap ${cur.d.toFixed(2)} → least ${cur.least.toFixed(2)}, foe ${cur.fs}`);
    }
    cur = null;
    if (c && c.hit && f) {
      const d = dist2(f.pos, this.pos) - f.r - this.r;
      cur = { n, t: Thumbs.t, d, want: d < 2.2, hit: 0, least: 9, fs: f.state, f };
      add('swing ' + n);
    }
    return out;
  };
  const oStart = Player.prototype.start;
  Player.prototype.start = function (n, ...r) {
    this.__n = n;
    return oStart.call(this, n, ...r);
  };
  Bus.on('hit', e => {
    add('hit');
    if (cur && !cur.hit) {
      cur.hit = 1;
      list('gap at hit', dist2(cur.f.pos, G.player.pos) - cur.f.r - G.player.r);
      list('time to hit', Thumbs.t - cur.t);
    }
  });
  Bus.on('hurt', e => add('hurt in ' + (G.player.__st || '?')));
  Bus.on('parry', () => add('parried'));
  Bus.on('riposte', () => add('ripostes'));
  const RUNS = +DO.runs,
    film = DO.film ? DO.film.split(':').map(Number) : null,
    r3 = v => v.map(x => Math.round(x * 1000) / 1000),
    fr = [];
  const T0 = performance.now();
  let frames = 0,
    bad = 0;
  // --probe flare|roll|back|side   he stands still in front of one creature and answers each of its blows exactly so many seconds before it lands:
  // a map of what saves him and what does not
  if (DO.probe) {
    const what = DO.probe,
      out = {};
    let n = 0;
    for (let lead = 0; lead <= 0.56; lead += 0.04)
      for (let r = 0; r < RUNS; r++) {
        reseed(+DO.seed + n++);
        G.clearFoes();
        G.later = [];
        G.stop = G.slowT = 0;
        G.mode = 'play';
        G.token = null;
        G.time += 10;
        Growth.fresh();
        const p = G.player;
        p.reset([0, 0, 0], 0);
        p.lock = null;
        G.cam.yaw = 0;
        Input.q.length = 0;
        G.spawnFoe(DO.foe, { x: 0, z: 2.6, yaw: PI, seed: r });
        let t = 0,
          done = 0,
          got = null,
          on = null,
          name = '';
        const off = [
          Bus.on('hurt', () => {
            if (!got && DO.log)
              console.log(
                name,
                'lead',
                lead.toFixed(2),
                'hurt',
                (G.foes[0].ct - (G.foes[0].clip.hit[0][0] || 0)).toFixed(2),
                's after the first edge, own clip',
                p.__n,
                (p.ct || 0).toFixed(2),
              );
            got = got || 'hurt';
          }),
          Bus.on('parry', () => (got = got || 'saved')),
        ];
        while (t < 14 && !done) {
          const f = G.foes[0],
            h = f && f.clip && f.clip.hit,
            hs = h && h.length ? (h[0][0] !== undefined ? h[0][0] : h[0]) : null;
          Input.I.mag = 0;
          if (f && f.state === 'attack' && hs !== null && !on && f.ct < 0.1) {
            on = f.clip;
            name =
              Object.keys(typeof CC === 'object' && DO.foe === 'chorister' ? CC : HC_ALL(f)).find(
                k => (DO.foe === 'chorister' ? CC : HC_ALL(f))[k] === on,
              ) || '?';
          }
          if (on && !on.__p && f.ct >= hs - lead) {
            on.__p = 1;
            if (what === 'side') ((Input.I.yaw = p.yaw + 1.5), (Input.I.mag = 1), Input.push('roll'));
            else if (what === 'back') ((Input.I.yaw = p.yaw + PI), (Input.I.mag = 1), Input.push('roll'));
            else if (what === 'roll') ((Input.I.yaw = p.yaw), (Input.I.mag = 1), Input.push('roll'));
            else Input.push(what);
          }
          G.update(1 / 60);
          t += 1 / 60;
          if (on && (f.clip !== on || f.ct > hs + 0.45 || got)) done = 1;
        }
        if (on) delete on.__p;
        for (const o of off) o();
        const k = name || 'none',
          c = ((out[k] = out[k] || {})[lead.toFixed(2)] = out[k][lead.toFixed(2)] || '');
        out[k][lead.toFixed(2)] = c + (got === 'hurt' ? 'x' : got === 'saved' ? 'P' : '.');
      }
    console.log(`${what} against each blow of ${DO.foe}: x hurt, P parried, . untouched; along the top, seconds before the blow lands`);
    const L = [];
    for (let l = 0; l <= 0.56; l += 0.04) L.push(l.toFixed(2));
    console.log('  ' + 'blow'.padEnd(10) + L.map(x => x.padStart(RUNS + 1)).join(' '));
    for (const k in out) console.log('  ' + k.padEnd(10) + L.map(x => (out[k][x] || '').padStart(Math.max(5, RUNS + 1))).join(' '));
    process.exit(0);
  }
  for (let r = 0; r < RUNS; r++) {
    reseed(+DO.seed + r);
    G.clearFoes();
    G.later = [];
    G.stop = G.slowT = 0;
    G.mode = 'play';
    G.cut = false;
    G.token = null;
    G.time += 10;
    Growth.fresh();
    const p = G.player;
    p.reset([0, 0, 0], 0);
    p.lock = null;
    G.cam.yaw = 0;
    Thumbs.reset();
    for (let i = 0; i < +DO.n; i++) G.spawnFoe(DO.foe, { x: (i - (DO.n - 1) / 2) * 1.6, z: +DO.gap, yaw: PI, seed: r * 7 + i });
    let t = 0,
      dead = 0,
      hp0 = p.hp,
      pen = 0,
      camv = 0,
      yaw0 = G.cam.yaw;
    while (t < +DO.secs) {
      p.__st = p.clip ? p.__n : p.state;
      Thumbs.step(1 / 60);
      G.update(1 / 60);
      t += 1 / 60;
      frames++;
      if (!isFinite(p.pos[0] + p.pos[1] + p.rig.P[5][1])) bad++;
      for (const f of G.foes)
        if (!f.dead) {
          const g = dist2(f.pos, p.pos) - f.r - p.r;
          pen = min(pen, g);
          if (cur && cur.f === f) cur.least = min(cur.least, g);
        }
      camv = max(camv, abs(wrapA(G.cam.yaw - yaw0)) * 60);
      yaw0 = G.cam.yaw;
      view(p);
    if (film && r === 0 && t >= film[0] && t <= film[1]) shoot(t);
      if (p.dead) {
        add('died');
        break;
      }
      if (G.foes.every(f => f.dead)) {
        if (!dead) list('time to kill', t);
        dead += 1 / 60;
        if (dead > 0.6) break;
      }
    }
    if (cur && cur.want && !cur.hit) add('missed ' + cur.n);
    cur = null;
    list('hp left', p.hp);
    list('deepest', pen);
    list('camera rad/s', camv);
    if (t >= +DO.secs) add('not finished');
  }
  // what the picture is like: how much of him is in it, whether a creature stands before the lens, whether the one he fights is in it
function view(p) {
  const c = G.lastCam;
  if (!c || G.cine || G.rc) return;
  const f = vnorm(vsub(c.look, c.pos)),
    rt = vnorm(vcross(f, [0, 1, 0])),
    up = vcross(rt, f),
    k = 1 / Math.tan(0.45),
    asp = Stage.w / Stage.h,
    at = q => {
      const d = vsub(q, c.pos),
        z = max(0.05, vdot(d, f));
      return [(vdot(d, rt) * k) / z / asp, (vdot(d, up) * k) / z, z];
    },
    out = q => abs(q[0]) > 0.98 || abs(q[1]) > 0.98;
  add('frames');
  const head = at(p.rig.P[5]),
    hip = at(p.rig.P[1]);
  if (out(hip) || out(head)) add('he leaves the picture');
  if (p.lock && !p.lock.dead && out(at(p.lock.core()))) add('the foe leaves the picture');
  const chest = p.rig.attach(3, [0, 1.35, 0]),
    L = vsub(chest, c.pos),
    l = vlen(L);
  for (const q of G.foes)
    if (!q.dead && !q.dormant)
      for (const [a, b, r] of q.caps()) {
        const m = vlerp(a, b, 0.5),
          s = sat(vdot(vsub(m, c.pos), L) / (l * l));
        if (s < 0.93 && vdist(m, vmad(c.pos, L, s)) < r + 0.12) {
          add('somebody stands before the lens');
          return;
        }
      }
}
function shoot(t) {
    const p = G.player,
      g = p.rig,
      b = p.body;
    fr.push({
      t: +t.toFixed(2),
      st: p.state,
      ct: +(p.ct || 0).toFixed(2),
      cn: p.clip ? p.__n : p.state,
      hp: p.hp | 0,
      pos: r3(p.pos),
      yaw: p.yaw,
      P: g.P.map(r3),
      hd: r3(g.attach(5, [0, 1.72, 0])),
      hf: r3(g.attach(5, [0, 1.7, 0.2])),
      sw: [r3(b.blade(-0.16)), r3(b.blade(1.3)), r3(vadd(b.blade(0.2), qrot(b.sq, [0, 0.2, 0]))), r3(vadd(b.blade(0.2), qrot(b.sq, [0, -0.2, 0])))],
      lamp: [r3(g.lampP), r3(b.tip)],
      cape: Array.from(b.cape.p, x => Math.round(x * 1000) / 1000),
      nx: b.cape.nx,
      line: b.line ? b.line.map(r3) : null,
      chain: b.chain.p ? b.chain.p.map(r3) : null,
      cam: [r3(G.lastCam.pos), r3(G.lastCam.look)],
      stop: G.stop > 0,
      foes: G.foes.map(f => ({
        pos: r3(f.pos),
        r: f.r,
        h: f.h || 1.8,
        st: f.state,
        ct: +(f.ct || 0).toFixed(2),
        hp: f.hp | 0,
        open: f.open > 0,
        P: f.rig && f.rig.P ? f.rig.P.slice(0, 22).map(r3) : null,
        caps: f.caps ? f.caps().map(c => [r3(c[0]), r3(c[1]), c[2]]) : [],
      })),
    });
  }
  const med = l => {
      const s = l.slice().sort((a, b) => a - b);
      return [s[0], s[(s.length / 2) | 0], s[s.length - 1]].map(x => x.toFixed(2)).join(' / ');
    },
    g = k =>
      Object.keys(Sum)
        .filter(x => x.startsWith(k))
        .sort((a, b) => Sum[b] - Sum[a])
        .map(x => x.slice(k.length) + ' ' + Sum[x])
        .join(', ');
  console.log(
    `${DO.style} against ${DO.n} ${DO.foe}: ${RUNS} fights, ${((performance.now() - T0) / frames).toFixed(2)} ms a frame here${bad ? ', ' + bad + ' BROKEN FRAMES' : ''}`,
  );
  for (const k of ['time to kill', 'hp left', 'gap at hit', 'time to hit', 'deepest', 'camera rad/s'])
    if (Sum[k]) console.log('  ' + k.padEnd(13), med(Sum[k]), '(least / middle / most of ' + Sum[k].length + ')');
  for (const k of ['press ', 'swing ', 'missed ', 'hurt in ']) console.log('  ' + k.padEnd(13), g(k) || '-');
  const pc = k => k + ' ' + ((100 * (Sum[k] || 0)) / (Sum.frames || 1)).toFixed(1) + ' %';
  console.log('  picture      ', ['he leaves the picture', 'the foe leaves the picture', 'somebody stands before the lens'].map(pc).join(', '));
  console.log(
    '  other        ',
    ['hit', 'told', 'parried', 'ripostes', 'died', 'not finished']
      .filter(k => Sum[k])
      .map(k => k + ' ' + Sum[k])
      .join(', '),
  );
  if (film) globalThis.__done = fr;
}

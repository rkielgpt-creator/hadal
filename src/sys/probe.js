// ───────────────────────── the phone's own word: ?probe in the address, or Settings → Picture → Test this phone ─────────────────────────
// No browser on a phone tells what its graphics card is doing. So the page draws three heavy views, notes down every call one picture makes, and plays
// that list many times over with one part left out at a time: what is missing from the clock is what the part costs. Then it swims for a few seconds as in
// play and counts the late pictures. Nothing here runs in the game itself, and no descent is touched. docs/PERF.md explains the lines it writes.
const Probe = {
  on: /[?&](probe\b|bench=)/.test(location.search),
  bench: (/[?&]bench=(\w+)/.exec(location.search) || [])[1] || '', // the other test, for us: a fight with each part left out in turn (sys/probe_bench.js)
  // the parts of the main shader that uCut leaves out (FS_MAIN, PART)
  PARTS: { shade: 1, caustic: 2, relief: 4, lamps: 8, fill: 16, flat: 64 },
  t: { page: performance.now() },
  warmed: [0, 0], // milliseconds the same took behind the loading page (core/warm.js), and how many
  first: {}, // program → [milliseconds its first draws held everything up, how many ways it was drawn], behind the loading page
  later: {}, // …and once the title stood: that is stutter
  mem: { tex: 0, buf: 0, rb: 0 },
  size: new Map(),
  line: [],
  mark(k) {
    this.t[k] = performance.now();
  },
  // ───── from the first call on: what is put on the card, and what the first draw of every program costs
  hook() {
    const g = gl,
      P = WebGL2RenderingContext.prototype,
      M = this.mem,
      size = this.size,
      F = { [g.RGBA32F]: 16, [g.RGBA16F]: 8, [g.R16F]: 2, [g.RG16F]: 4, [g.R8]: 1, [g.RG8]: 2, [g.DEPTH_COMPONENT16]: 2, [g.R32F]: 4, [0x93b0]: 1 },
      bound = {},
      own = (k, f) => (Many.door(k)[k] = f), // behind the guards of core/many.js
      put = (o, kind, n) => {
        const was = size.get(o);
        if (was) M[was[0]] -= was[1];
        size.set(o, [kind, n]);
        M[kind] += n;
      },
      gone = o => {
        const was = size.get(o);
        if (was) M[was[0]] -= was[1];
        size.delete(o);
      };
    own('bindTexture', (t, o) => ((bound[t] = o), P.bindTexture.call(g, t, o)));
    own('bindBuffer', (t, o) => ((bound[t] = o), P.bindBuffer.call(g, t, o)));
    own('bindRenderbuffer', (t, o) => ((bound[t] = o), P.bindRenderbuffer.call(g, t, o)));
    own('bindVertexArray', o => ((bound[g.ELEMENT_ARRAY_BUFFER] = null), P.bindVertexArray.call(g, o)));
    const tex = (t, l, f, w, h, d) => {
      let n = 0;
      for (let i = 0; i < l; i++) n += max(1, w >> i) * max(1, h >> i) * (t === g.TEXTURE_3D ? max(1, d >> i) : d);
      put(bound[t], 'tex', n * (F[f] || 4) * (t === g.TEXTURE_CUBE_MAP ? 6 : 1));
    };
    own('texStorage2D', (t, l, f, w, h) => (tex(t, l, f, w, h, 1), P.texStorage2D.call(g, t, l, f, w, h)));
    own('texStorage3D', (t, l, f, w, h, d) => (tex(t, l, f, w, h, d), P.texStorage3D.call(g, t, l, f, w, h, d)));
    own('renderbufferStorage', (t, f, w, h) => (put(bound[t], 'rb', w * h * 4), P.renderbufferStorage.call(g, t, f, w, h)));
    own('bufferData', (...a) => {
      if (bound[a[0]]) put(bound[a[0]], 'buf', typeof a[1] === 'number' ? a[1] : a[4] ? a[4] * a[1].BYTES_PER_ELEMENT : a[1] ? a[1].byteLength : 0);
      return P.bufferData.apply(g, a);
    });
    for (const k of ['deleteTexture', 'deleteBuffer', 'deleteRenderbuffer']) own(k, o => (gone(o), P[k].call(g, o)));
    // the first draw of a program for a kind of target makes the driver build it to order, there and then
    const seen = new Set();
    let blend = 0,
      fb = null;
    own('enable', c => (c === g.BLEND && (blend = 1), P.enable.call(g, c)));
    own('disable', c => (c === g.BLEND && (blend = 0), P.disable.call(g, c)));
    own('bindFramebuffer', (t, f) => ((fb = f), P.bindFramebuffer.call(g, t, f)));
    const many = caps.multi && caps.multi.multiDrawElementsWEBGL;
    this.flushed = Object.fromEntries(this.DRAWS.map(k => [k, Many.door(k)[k]])); // the draws as initGL has made them: they send the uniforms first
    [...this.DRAWS, ...(many ? ['many'] : [])].forEach(k =>
      own(k, (...a) => {
        const p = Program.cur,
          id = (p ? p.name : '?') + '|' + this.passOf(fb) + '|' + blend;
        const f0 = k === 'many' ? many : P[k],
          me = k === 'many' ? caps.multi : g;
        Program.flush();
        if (seen.has(id)) return f0.apply(me, a);
        seen.add(id);
        g.getError();
        const t = performance.now();
        f0.apply(me, a);
        g.getError();
        const f = Warm.busy ? this.warmed : ((this.t.title ? this.later : this.first)[p ? p.name : '?'] ||= [0, 0]);
        f[0] += performance.now() - t;
        f[1]++;
      }),
    );
    if (many) caps.multi.multiDrawElementsWEBGL = g.many;
  },
  DRAWS: ['drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced'],
  // from here on nothing stands between the game and the card
  unhook() {
    const flushed = this.flushed;
    delete gl.many;
    for (const k of ['enable', 'disable', 'bindFramebuffer']) Many.door(k)[k] = WebGL2RenderingContext.prototype[k];
    for (const k of this.DRAWS) Many.door(k)[k] = flushed[k];
    if (caps.multi) delete caps.multi.multiDrawElementsWEBGL;
  },
  // which pass draws into this framebuffer
  passOf(f) {
    if (!f) return 'screen';
    const is = t => t && t.f === f;
    if (is(R.main)) return 'main';
    if (is(R.refl)) return 'mirror';
    if (R.shDs && Object.values(R.shDs).some(is)) return 'shadow';
    if (is(R.vol) || is(R.vol2)) return 'haze';
    if (is(R.lit_)) return 'join';
    if (is(R.hisA) || is(R.hisB) || is(R.comp)) return 'history';
    if (is(R.ldr)) return 'grade';
    if (is(R.occ)) return 'contact';
    if (is(R.ripA) || is(R.ripB)) return 'ripple';
    if (R.chain && R.chain.some(is)) return 'glow';
    return 'other';
  },
  // what a draw of the main pass is part of
  kind(n) {
    return /^(skin|plain|cloth|gore|soak|solid)/.test(n) ? 'bodies' : /^(sway|under)/.test(n) ? 'plants' : /^inst/.test(n) ? 'things' : /^terr/.test(n) ? 'ground' : /^(sky|far|water)/.test(n) ? n : 'rest';
  },
  // ───── pictures as a list of calls. Two on end, since some targets take turns from one picture to the next
  record(draw) {
    const g = gl,
      P = WebGL2RenderingContext.prototype,
      L = [],
      names = [];
    let fb = null,
      late = false;
    for (const k of Object.getOwnPropertyNames(P)) {
      const d = Object.getOwnPropertyDescriptor(P, k);
      if (typeof d.value !== 'function' || /^(get|is|check|create|delete|read|finish|flush|fence|client|wait|constructor|make|begin|end|texStorage|renderbufferStorage)/.test(k)) continue;
      const at = Many.door(k),
        was = Object.hasOwn(at, k) ? at[k] : null;
      names.push([k, was, at]);
      at[k] = (...a) => {
        if (k === 'bindFramebuffer' && a[0] !== g.READ_FRAMEBUFFER) (fb = a[1]), (late = false);
        if (this.DRAWS.includes(k)) Program.flush(); // so that it is noted before the draw that it is for
        const kept = a.map(v => (ArrayBuffer.isView(v) || Array.isArray(v) ? v.slice() : v)),
          drawn = this.DRAWS.includes(k),
          prog = Program.cur ? Program.cur.name : '?';
        let pass = this.passOf(fb);
        if (pass === 'history' && drawn) {
          if (late) pass = 'sprites';
          late = true;
        }
        L.push({ k, f: d.value, a: kept, pass, drawn, prog, kind: drawn && pass === 'main' ? this.kind(prog) : '' });
        return was && !drawn ? was.apply(g, a) : d.value.apply(g, a);
      };
    }
    // the two calls that belong to an extension and not to the context
    const x = caps.dbi,
      mask = x && x.colorMaskiOES,
      y = caps.multi,
      many = y && y.multiDrawElementsWEBGL,
      manyI = y && y.multiDrawElementsInstancedWEBGL;
    if (y)
      y.multiDrawElementsWEBGL = (...a) => {
        const pass = this.passOf(fb),
          prog = Program.cur ? Program.cur.name : '?';
        L.push({ k: 'multiDraw', f: { apply: (_, b) => many.apply(y, b) }, a: a.map(v => (ArrayBuffer.isView(v) ? v.slice() : v)), pass, drawn: true, prog, kind: pass === 'main' ? this.kind(prog) : '' });
        return many.apply(y, a);
      };
    if (manyI)
      y.multiDrawElementsInstancedWEBGL = (...a) => {
        const pass = this.passOf(fb),
          prog = Program.cur ? Program.cur.name : '?';
        L.push({ k: 'multiDraw', f: { apply: (_, b) => manyI.apply(y, b) }, a: a.map(v => (ArrayBuffer.isView(v) ? v.slice() : v)), pass, drawn: true, prog, kind: pass === 'main' ? this.kind(prog) : '' });
        return manyI.apply(y, a);
      };
    if (x)
      x.colorMaskiOES = (...a) => {
        L.push({ k: 'colorMaski', f: { apply: (_, b) => mask.apply(x, b) }, a, pass: '', kind: '' });
        return mask.apply(x, a);
      };
    try {
      draw();
    } finally {
      for (const [k, was, at] of names) was ? (at[k] = was) : delete at[k];
      // (put back as they were, not taken away: the bench keeps a watch of its own on all three)
      if (x) x.colorMaskiOES = mask;
      if (y) (y.multiDrawElementsWEBGL = many), manyI && (y.multiDrawElementsInstancedWEBGL = manyI);
    }
    return L;
  },
  // the list with a part left out: c → keep it?   blind: everything falls into one pixel; bare: and every draw is one triangle
  list(L, keep = null, blind = false, bare = false) {
    const out = [];
    for (const c of L) {
      const work = c.drawn || c.k === 'clear' || c.k === 'invalidateFramebuffer' || c.k === 'blitFramebuffer';
      if (work && keep && !keep(c)) continue;
      let a = blind && c.k === 'viewport' ? [0, 0, 1, 1] : c.a;
      if (bare && c.drawn) {
        a = a.slice();
        if (c.k === 'multiDraw') {
          a[1] = a[1].map(n => min(n, 3));
          out.push([c.f, a]);
          continue;
        }
        const i = c.k.startsWith('drawArrays') ? 2 : 1;
        a[i] = min(a[i], 3);
        if (c.k.endsWith('Instanced')) a[a.length - 1] = 1;
      }
      out.push([c.f, a]);
    }
    return out;
  },
  play(l) {
    for (let i = 0; i < l.length; i++) l[i][0].apply(gl, l[i][1]);
    gl.flush();
  },
  one: new Uint8Array(4),
  // everything sent so far is done
  sync() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.one);
  },
  // milliseconds a picture, many drawn on end. The clock of Safari counts whole milliseconds, so a turn has to be long
  async clock(l, ms = 230) {
    const g = gl;
    this.sync();
    let n = 2,
      t = performance.now();
    for (let i = 0; i < n; i++) this.play(l);
    this.sync();
    const guess = max(0.5, (performance.now() - t) / n);
    if (guess < ms / 2) {
      n = clamp(round(ms / guess), 2, 90);
      t = performance.now();
      for (let i = 0; i < n; i++) this.play(l);
      this.sync();
      t = (performance.now() - t) / n;
    } else t = guess;
    t /= 2;
    if (g.isContextLost()) throw Error('the card gave up');
    this.done += 1;
    this.say();
    await this.rest(12);
    return t;
  },
  rest: ms => new Promise(r => setTimeout(r, ms)),
  cut(v) {
    for (const p of R.allPrograms())
      if (p.u && p.u.uCut) {
        gl.useProgram(p.p);
        gl.uniform1i(p.u.uCut.l, v);
      }
    if (Program.cur) gl.useProgram(Program.cur.p);
  },
  done: 0,
  whole: 65,
  say(t) {
    if (t) this.word = t;
    this.el.querySelector('p').textContent = `${this.word} · ${min(99, round((this.done / this.whole) * 100))}%`;
  },
  // ───── the views
  async stand(steps) {
    for (let i = 0; i < steps; i++) {
      G.update(1 / 60);
      if (i % 40 === 39) await this.rest(0);
    }
  },
  async settle(s = 20) {
    const t = performance.now();
    while ((Work.q.length || Work.waiting) && performance.now() - t < s * 1000) await this.rest(30);
  },
  async crowd(list) {
    G.clearFoes();
    const p = G.player,
      c = cos(p.yaw || 0),
      s = sin(p.yaw || 0),
      F = [];
    for (const [id, x, z] of list) {
      const sp = G.spawnFoe(id, { x: p.pos[0] + x * c + z * s, z: p.pos[2] - x * s + z * c, yaw: (p.yaw || 0) + PI, trait: false });
      await Promise.race([sp.ready, this.rest(9000)]);
      if (sp.foe) F.push(sp.foe);
    }
    p.hp = p.maxHp = 1e6;
    for (const f of F) {
      f.dormant = false;
      f.hp = f.maxHp = 9000;
    }
    await this.settle();
  },
  // the hands of a player who strikes, rolls and looks about, the same in every test
  hands(run, clock, flare) {
    let n = 0,
      was = 0;
    Input.read = () => {
      n = clock ? floor(G.time * 60) : n + 1;
      return { mag: run ? 1 : 0, yaw: G.cam.yaw + 0.4 * sin(n * 0.013), run, heavyHeld: false, atkHeld: false, castHeld: false, cx: 0, cy: 0, cxr: 0 };
    };
    // by the clock (the fight test): a blow every 34 sixtieths whatever the pictures do, every fourth a heavy one, now and then a roll
    Input.take = () => {
      if (!clock) return !run && n % 34 === 0 ? ['atk'] : run && n % 170 === 0 ? ['roll'] : [];
      const k = floor(n / 34),
        go = k !== was;
      was = k;
      return !go ? [] : flare && k % 11 === 5 ? ['flare'] : k % 9 === 8 ? ['roll'] : [k % 4 === 3 ? 'heavy' : 'atk']; // (flare: now and then his lantern flares, and what is oil burns)
    };
  },
  async view(name, all) {
    this.say(name);
    this.hands(false);
    await this.stand(70);
    const draw = () => R.render(G.focus || G.player.pos);
    if (this.tell) {
      // a few blows with every first draw still under watch
      for (let i = 0; i < 60; i++) G.update(1 / 60), draw();
      this.tell();
      this.tell = null;
    }
    // as in play: one picture after another, each waited for
    let up = 0,
      dr = 0,
      wait = 0,
      peak = [0, 0];
    const N = 30;
    for (let i = 0; i < N + 4; i++) {
      const a = performance.now();
      G.update(1 / 60);
      const b = performance.now();
      draw();
      const c = performance.now();
      this.sync();
      if (i > 3) (up += b - a), (dr += c - b), (wait += performance.now() - c), (peak = [max(peak[0], b - a), max(peak[1], c - b)]);
      if (i % 8 === 7) await this.rest(0);
    }
    G.update(1 / 60);
    const cost = {},
      count = () => {
        for (const k in R.cost) for (let i = 0; i < 2; i++) (cost[k] ||= [0, 0])[i] += R.cost[k][i] / 2;
      };
    const L = this.record(() => (draw(), count(), G.update(1 / 60), draw(), count())),
      T = {},
      base = [],
      f = v => (v < 10 ? v.toFixed(2) : v.toFixed(1)),
      every = this.list(L),
      less = async (k, keep) => (T[k] = await this.clock(this.list(L, keep)));
    await this.clock(every, 120);
    base.push(await this.clock(every));
    const err = gl.getError();
    if (err) this.line.push(`(${name}: error ${err} while playing back)`);
    const has = new Set(L.filter(c => c.drawn).map(c => c.pass)),
      kinds = new Set(L.map(c => c.kind).filter(Boolean)),
      passes = [],
      sorts = [],
      parts = [];
    for (const k of ['mirror', 'shadow', 'haze', 'contact', 'glow', 'history', 'sprites', 'grade', 'ripple'])
      if (has.has(k)) {
        await less(k, c => c.pass !== k);
        passes.push(k);
      }
    base.push(await this.clock(every));
    if (all) {
      for (const k of ['bodies', 'plants', 'things', 'ground', 'under', 'water', 'sky', 'far'])
        if (kinds.has(k)) {
          await less(k, c => c.kind !== k);
          sorts.push(k);
        }
      base.push(await this.clock(every));
    }
    for (const k in this.PARTS)
      if (all || k === 'flat') {
        this.cut(this.PARTS[k]);
        T[k] = await this.clock(every);
        parts.push(k);
      }
    this.cut(0);
    base.push(await this.clock(every));
    // the same calls with one triangle each, all in one pixel: what it costs to ask. And all the shapes, but no pixels
    T.calls = await this.clock(this.list(L, null, true, true));
    T.shapes = await this.clock(this.list(L, null, true));
    const b = base.reduce((s, v) => s + v, 0) / base.length,
      minus = l => l.map(k => `${k} ${(b - T[k]).toFixed(2)}`).join(', ');
    // the same view in half the pixels
    App.level(0);
    R.scaleMul = 0.5;
    App.resize(true);
    draw();
    draw();
    const half = await this.clock(this.list(this.record(() => (draw(), draw()))));
    R.scaleMul = 1;
    App.resize(true);
    draw();
    const n = round(L.length / 2),
      sum = k => Object.values(cost).reduce((s, v) => s + v[k], 0);
    this.line.push(
      '',
      `${name.toUpperCase()}  ${R.main.w}x${R.main.h} shown ${R.comp.w}x${R.comp.h}, ${n} calls, ${round(sum(1))} draws, ${round(sum(0) / 1000)}k triangles (main ${round(cost.main[0] / 1000)}k, mirror ${round(cost.refl[0] / 1000)}k)`,
      `script ${f(up / N)} (worst ${peak[0].toFixed(0)}) + drawing ${f(dr / N)} (worst ${peak[1].toFixed(0)}), then waited ${f(wait / N)}`,
      `picture ${f(b)} (${f(base[0])} at first, ${f(base[base.length - 1])} at last), half the pixels ${f(half)}, no pixels ${f(T.shapes)}, calls only ${f(T.calls)}`,
      `without: ${minus(passes)}`,
    );
    if (sorts.length) this.line.push(`in the main view: ${minus(sorts)}`);
    this.line.push(`of its shader: ${minus(parts)}`);
  },
  // ───── a swim through the region at the screen's own pace, everything on
  async swim(secs) {
    this.say('Swimming');
    this.hands(true);
    const gap = [],
      list = [],
      run = Work.run,
      ren = R.render,
      m = { up: 0, draw: 0, work: 0 },
      from = G.player.pos.slice();
    let work = 0,
      draw = 0;
    Work.run = function (ms) {
      const t = performance.now();
      run.call(this, ms);
      work += performance.now() - t;
    };
    R.render = function (f) {
      const t = performance.now();
      ren.call(this, f);
      draw += performance.now() - t;
    };
    let far = 0;
    await new Promise(end => {
      let t0 = 0,
        was = 0,
        n = 0;
      const go = now => {
        if (!t0) t0 = was = now;
        const g = now - was;
        was = now;
        const w = work;
        work = draw = 0;
        const t = performance.now();
        App.frame(min(0.05, max(g, 1) / 1000));
        const s = performance.now() - t;
        if (n++ > 2) {
          gap.push(g);
          list.push([g, s - draw, draw, w]);
          m.up += s - draw;
          m.draw += draw;
          m.work += w;
        }
        far = hypot(G.player.pos[0] - from[0], G.player.pos[2] - from[2]);
        if (now - t0 < secs * 1000) requestAnimationFrame(go);
        else end();
      };
      requestAnimationFrame(go);
    });
    Work.run = run;
    R.render = ren;
    const s = gap.slice().sort((a, b) => a - b),
      q = k => s[min(s.length - 1, floor(s.length * k))].toFixed(0),
      n = s.length,
      late = gap.filter(g => g > max(1.5 * this.beat, 21)).length;
    // a long gap belongs to what was done in the picture before it
    const worst = list.map((l, i) => [l[0], ...(i ? list[i - 1].slice(1, 3) : [0, 0]), l[3]]).sort((a, b) => b[0] - a[0]).slice(0, 5);
    this.line.push(
      '',
      `SWIM ${secs} s, ${far.toFixed(0)} m: ${n} pictures, ${((n * 1000) / gap.reduce((a, b) => a + b, 0)).toFixed(1)} a second; gaps median ${q(0.5)}, 95% ${q(0.95)}, 99% ${q(0.99)}, longest ${q(1)}; ${late} late`,
      `script ${(m.up / n).toFixed(2)} + drawing ${(m.draw / n).toFixed(2)} + loading ${(m.work / n).toFixed(2)} a picture`,
      `worst (gap: script/drawing/loading): ${worst.map(w => `${w[0].toFixed(0)}: ${w.slice(1).map(v => v.toFixed(0)).join('/')}`).join(', ')}`,
    );
  },
  // all that script holds on to in large pieces
  held() {
    const seen = new Set(),
      bufs = new Set(),
      todo = [Assets, Files, World, G, R, Snd, Wounds, UI, FX, Regions].map(o => [o, 0]);
    let snd = 0,
      js = 0;
    while (todo.length) {
      const [o, d] = todo.pop();
      if (!o || (typeof o !== 'object' && typeof o !== 'function') || seen.has(o) || d > 14) continue;
      seen.add(o);
      if (seen.size > 6e5) break;
      const b = ArrayBuffer.isView(o) ? o.buffer : o instanceof ArrayBuffer ? o : null;
      if (b) {
        if (!bufs.has(b)) (js += b.byteLength), bufs.add(b);
        continue;
      }
      if (window.AudioBuffer && o instanceof AudioBuffer) {
        snd += o.length * o.numberOfChannels * 4;
        continue;
      }
      if (o instanceof Node || o === window) continue;
      if (o instanceof Map || o instanceof Set) for (const v of o.values()) todo.push([v, d + 1]);
      else if (!Array.isArray(o) || typeof o[0] === 'object')
        for (const k of Object.keys(o)) {
          const p = Object.getOwnPropertyDescriptor(o, k);
          if (p && p.value && typeof p.value === 'object') todo.push([p.value, d + 1]);
        }
    }
    return [js, snd, seen.size];
  },
  // the same throws in every test
  dice(seed) {
    Math.random = () => {
      let q = (seed = (seed + 0x6d2b79f5) | 0);
      q = Math.imul(q ^ (q >>> 15), q | 1);
      q ^= q + Math.imul(q ^ (q >>> 7), q | 61);
      return ((q ^ (q >>> 14)) >>> 0) / 4294967296;
    };
  },
  // who and what this is, and the screen's own beat with nothing to do
  async head(title) {
    const g = await new Promise(r => {
      const a = [];
      let p = 0;
      const f = t => {
        if (p) a.push(t - p);
        p = t;
        a.length < 40 ? requestAnimationFrame(f) : r(a.sort((x, y) => x - y));
      };
      requestAnimationFrame(f);
    });
    this.beat = g[20];
    const ua = navigator.userAgent,
      os = (/(?:iPhone )?OS ([\d_]+)|Android [\d.]+|Mac OS X [\d_]+|Linux|Windows/.exec(ua) || ['?'])[0].replace(/_/g, '.'),
      v = (/Version\/([\d.]+)|(?:Chrome|CriOS|FxiOS)\/([\d.]+)/.exec(ua) || ['?'])[0],
      x = gl.getExtension('WEBGL_debug_renderer_info');
    this.line.push(
      `${title} · ${document.querySelector('base') ? (document.querySelector('base').getAttribute('href') || '').replace(/^v\/|\/$/g, '') : 'dev'} · ${new Date().toISOString().slice(0, 16)}`,
      `${os}, ${v}, ${x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)}, ${navigator.hardwareConcurrency || '?'} cores, ${matchMedia('(display-mode: standalone)').matches ? 'on the Home Screen' : 'in the browser'}`,
      `screen ${screen.width}x${screen.height} x${devicePixelRatio}, ${(1000 / this.beat).toFixed(0)} Hz (gap ${g[2].toFixed(1)} to ${g[37].toFixed(1)}); level of detail ${R.q}; canvas ${App.cv.width}x${App.cv.height}; ${['float', 'half', 'dbi', 'par', 'aniso'].filter(k => caps[k]).join(' ')}${gl.getExtension('EXT_disjoint_timer_query_webgl2') ? ' timer' : ''}${gl.getExtension('WEBGL_multi_draw') ? ' multi' : ''}${gl.getExtension('WEBGL_compressed_texture_astc') ? ' astc' : ''}`,
    );
  },
  async run() {
    const T = this.t,
      L = this.line,
      s = (a, b) => ((T[b] - T[a]) / 1000).toFixed(1),
      mb = n => (n / 1048576).toFixed(0);
    await this.head('HADAL phone test');
    const F = Object.entries(this.first).sort((a, b) => b[1][0] - a[1][0]),
      ft = F.reduce((q, f) => q + f[1][0], 0);
    L.push(`start: programs ${s('gl', 'made')} s, files and models by ${s('page', 'here')} s, the sea stood at ${s('page', 'title')} s`);
    L.push(`programs warmed: ${this.warmed[1]} in ${this.warmed[0].toFixed(0)} ms; first use of ${F.length} behind the loading page ${ft.toFixed(0)} ms: ${F.slice(0, 5).map(([k, f]) => `${k} ${f[0].toFixed(0)}`).join(', ')}`);
    const at = L.length;
    L.push('');
    // a descent of its own that is written nowhere
    await Save.ready;
    Save.cups = [];
    Save.slots = [null, null, null];
    this.dice(351);
    L.push(`the title at full speed ${App.ms ? App.ms.toFixed(1) : '?'} ms a picture: ${round((App.hz || 60) / App.every)} a second, step ${App.lv} (${Governor.why || 'the whole picture'})`);
    App.paused = true;
    App.qmode = App.q;
    App.level(0);
    G.calm = 0;
    G.pause = () => this.rest(0);
    const go = async (id, name, foes, all) => {
      if (G.region !== id) {
        this.say('On the way to ' + name);
        const t = performance.now();
        if (!(await G.travel(id, { seed: 351, quiet: true }))) throw Error('no way to ' + id);
        const a = performance.now();
        await App.follow;
        await this.settle();
        L.push('', `the way to ${name} took ${((a - t) / 1000).toFixed(1)} s, its creatures ${((performance.now() - a) / 1000).toFixed(1)} more`);
      }
      await this.stand(30);
      await this.crowd(foes);
      await this.view(name, all);
    };
    UI.start(true, 0, 112);
    await World.regrowing;
    await this.stand(525);
    await App.follow;
    await this.settle();
    this.tell = () => {
      const E = Object.entries(this.later).sort((a, b) => b[1][0] - a[1][0]);
      this.unhook();
      L[at] = `first use in play: ${E.length} programs, ${E.reduce((q, f) => q + f[1][0], 0).toFixed(0)} ms${E.length ? ': ' + E.slice(0, 8).map(([k, f]) => `${k} ${f[0].toFixed(0)}`).join(', ') : ''}`;
    };
    await go('shoal', 'Shoal', [['chorister', -3, 3.5], ['chorister', 3, 3.5], ['hermit', -1.5, 5], ['mourner', 2, 5]], true);
    if (!this.short) {
      await go('kelp', 'Kelp', [['hollow', -2, 4], ['hollow', 2, 4], ['chorister', -4, 5]], false);
      G.clearFoes();
      await this.swim(8);
      await go('parish', 'Parish', [['mourner', -2.5, 4], ['chorister', -4, 5], ['hollow', 0, 5.5]], false);
    } else await this.swim(4);
    const M = this.mem,
      [js, snd, objs] = this.held(),
      pm = performance.memory;
    L.push('', `memory: on the card ${mb(M.tex + M.rb)} MB pictures + ${mb(M.buf)} MB shapes; in script ${mb(js)} MB arrays, ${mb(snd)} MB sound, ${round(objs / 1000)}k things${pm ? `, heap ${mb(pm.usedJSHeapSize)} MB` : ''}; whole test ${((performance.now() - T.title) / 1000).toFixed(0)} s`);
  },
  async start() {
    const el = (this.el = document.createElement('section'));
    el.id = 'phone';
    el.className = 'lay';
    el.innerHTML = `<h2>${LET('Testing this phone')}</h2><p role="status"></p><small>Keep it in your hand, with the screen on. It takes under a minute.</small>`;
    Stage.el.appendChild(el);
    this.say('Looking at the screen');
    let bad = '';
    try {
      await (this.bench ? this.fight() : this.run());
    } catch (e) {
      bad = `stopped: ${e.message || e}\n${(e.stack || '').split('\n').slice(0, 4).join('\n')}`;
      console.error(e.stack || e);
    }
    if (bad) this.line.push('', bad);
    const text = (this.text = this.line.join('\n'));
    try {
      localStorage.setItem(this.bench ? 'hadal.bench' : 'hadal.probe', text);
      if (this.bench) this.post(text);
    } catch (e) {}
    el.innerHTML = `<h2>${LET('Done')}</h2><button class="big" id="copy">Copy</button><p role="status">Tap Copy, then paste it into the chat.</p><textarea readonly spellcheck="false"></textarea><button class="alt" id="home">Back to the game</button>`;
    const area = el.querySelector('textarea'),
      note = el.querySelector('p');
    area.value = text;
    el.querySelector('#copy').addEventListener('click', async () => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (e) {
        area.focus();
        area.setSelectionRange(0, text.length);
        ok = document.execCommand && document.execCommand('copy');
      }
      note.textContent = ok ? 'Copied. Paste it into the chat.' : 'Hold the text below, choose Select All, then Copy.';
    });
    el.querySelector('#home').addEventListener('click', () => (location.href = location.pathname));
    this.ended = true;
  },
  // from Settings: the page opens again as the test
  async open() {
    if (Save.live >= 0) await Save.now('probe');
    location.search = '?probe';
  },
};

// ───────────────────────── the fight bench: ?bench=fight in the address (tests/fight_bench.mjs opens it; so can any browser, from a link alone) ─────────────────────────
// A staged fight that goes on by itself, the same every time, with one part of the game left out in each bout (BOUTS). For every bout:
//   · the script's time for a picture (average, 99th, most), and by part (Perf)
//   · at the screen's pace, how long the page is held after the picture's script is done: Safari waits there until the picture two before is through the card
//     (WebKit 226841, 227059), so on a phone that time is the card's own word. Here it is layout and painting, and whatever else got in
//   · what the picture asks of the card, counted: calls, asks that wait for an answer, KB sent and KB of buffers touched by that, passes, MB a tile renderer loads
//     and stores for the targets, draws, triangles, changes of the page
//   · ways to draw that were never drawn before (a driver builds each to order: a stall), garbage and collections where the browser tells
//   · every picture over 25 ms with its cause: a first draw, an upload, a decode, a collection, or the part that took the time
// and where there is a real card (no &step): pictures a second, late turns, script and card on end (every picture waited for), the card alone (one picture as a
// list of calls, played flat out, whole and with a part left out), and whether the device grew hot (the same sum and drawing at first and at last).
//   &region=shoal|open|kelp|parish|vents  &seed=351  &secs=2 (a bout's length)  &parts=blood,shadows (only these; any name of Perf.off will do)  &tier=1
//   &step=1   pictures in steps of a sixtieth, one after the other, not at the screen's pace: for machines without a card
//   &dumb=1   nothing reaches the card but what makes things or answers (as tests/budget.mjs has it): the script alone is timed, everything is still counted
//   &cast=chapel,mourner,mourner,chorister,chorister   five of one's own choosing;  &flare=1  his lantern flares now and then, so that what is oil burns
//   &great=abbess   the strong one of the five is a keeper instead (any name of the Bestiary)
//   &long=180  instead of the bouts: one fight of so many seconds with everything on, a row for every five, and what lies about counted with it (pieces, tissue,
//              drops, marks, fires): does a fight grow dearer as its carnage gathers? Before it and after it the hero swings at nothing, and at last the ground is wiped
//   &px=40000 a small picture
//   &report=http://127.0.0.1:PORT/x   the page of results is posted there (this origin or this machine only), as { text, data }
// Nothing is written: a descent of its own, as in Probe.run. docs/PERF.md, "The fight bench".
Object.assign(Probe, {
  arg: (() => {
    const s = k => {
        const m = new RegExp('[?&]' + k + '=([^&#]*)').exec(location.search);
        return m ? decodeURIComponent(m[1]) : '';
      },
      n = (k, d) => (s(k) === '' || isNaN(+s(k)) ? d : +s(k));
    return { region: s('region') || 'shoal', seed: n('seed', 351), secs: n('secs', 2), parts: s('parts'), tier: n('tier', -1), step: n('step', 0), dumb: n('dumb', 0), px: n('px', 0), report: s('report'), great: s('great'), long: n('long', 0), cast: s('cast'), flare: n('flare', 0) };
  })(),
  // who fights where (tests/budget.mjs has the same five), and where they stand before him
  FIGHTS: {
    shoal: ['chorister', 'chorister', 'hermit', 'mourner', 'chorister'],
    open: ['chorister', 'chorister', 'hermit', 'mourner', 'chorister'],
    kelp: ['hollow', 'hollow', 'chorister', 'chorister', 'mourner'],
    parish: ['mourner', 'mourner', 'chorister', 'chorister', 'hollow'],
    vents: ['hollow', 'chorister', 'mourner', 'chorister', 'hollow'],
  },
  PLACE: [[-2.5, 4], [2.5, 4], [-1, 6], [2, 5.5], [-4, 5]],
  // [key, its name on the page, the switches of Perf.off, what else brings it about (a method here: true leaves it out, false brings it back)]
  BOUTS: [
    ['all', 'everything on'],
    ['gore', 'wounds, pieces and blood', '', 'gore'],
    ['blood', 'blood', 'blood'],
    ['pieces', 'pieces', 'pieces'],
    ['shadows', 'shadows', 'shadows'],
    ['mirror', 'the mirror', 'mirror'],
    ['cloth', 'cloth', 'cloth'],
    ['all', 'everything on'],
    ['sound', 'sound', 'sound', 'quiet'],
    ['page', 'the page above the picture', 'page', 'bare'],
    ['minds', 'minds', 'minds'],
    ['poses', 'poses', 'poses'],
    ['history', 'history (the adding up of pictures; the last step is two passes then)', '', 'plain'],
    ['last1', 'the last step in two passes, as it was', 'last1'],
    ['foes', 'two foes of five', '', 'fewer'],
    ['points', 'half the points', '', 'points'],
    ['all', 'everything on'],
  ],
  WITH: /^(foes|points|last1)$/, // bouts that put something in its place instead of leaving it out
  door: k => (typeof Many === 'undefined' ? gl : Many.door(k)), // where a hook stands: behind the guards of core/many.js, where there are any (an older source has none)
  slow: [], // [ms, script of that picture, its cause, in which bout]
  decodes: 0,
  // ───── what brings a part about that no switch does
  gore(v) {
    Wounds.setLevel(v ? 'none' : 'full');
  },
  quiet(v) {
    const c = Snd.ctx;
    if (!c || Snd.offline || Snd.muted || (v && c.state !== 'running')) return false; // nothing to leave out
    try {
      const p = v ? c.suspend() : c.resume();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  },
  bare(v) {
    for (const id of ['hud', 'touch']) {
      const e = document.getElementById(id);
      if (e) e.style.display = v ? 'none' : '';
    }
  },
  plain(v) {
    if (v) this.taa = R.noTaa;
    R.noTaa = v ? 1 : this.taa;
  },
  // two of the common ones stand far off meanwhile: there nobody moves or is drawn (FAR in game/foes.js)
  fewer(v) {
    if (v) {
      this.gone = this.cast.filter((f, i) => f && this.foes[i] === 'chorister' && f !== this.victim && !f.dead && !f.gone).slice(0, 2);
      if (!this.gone.length) return false;
    }
    for (const f of this.gone || []) if (!f.gone) f.pos[0] += v ? 900 : -900;
    if (!v) this.gone = null;
  },
  points(v) {
    if (R.scale) return void R.scale(v ? 0.5 : 1); // (into a corner of the same targets: nothing is made anew)
    R.scaleMul = v ? 0.5 : 1;
    App.resize(true);
  },
  // ───── the fight
  // who fell is made anew in his place, and the next of the common ones falls to the next blow that finds him
  turnover(k) {
    const p = G.player,
      C = this.cast,
      c = cos(p.yaw || 0),
      s = sin(p.yaw || 0),
      V0 = this.foes.map((id, i) => (id === 'chorister' ? i : -1)).filter(i => i >= 0),
      V = V0.length ? V0 : [this.foes.length - 1];
    p.hp = p.maxHp = 1e6;
    for (let i = 0; i < C.length; i++) {
      const f = C[i];
      if (f === 0 || (f && !f.dead && !f.gone)) continue; // (0: on his way)
      const [x, z] = this.PLACE[i],
        sp = G.spawnFoe(this.foes[i], { x: p.pos[0] + x * c + z * s, z: p.pos[2] - x * s + z * c, yaw: (p.yaw || 0) + PI, trait: false });
      C[i] = 0;
      sp.ready.then(() => {
        C[i] = sp.foe || null;
        if (!sp.foe) return;
        sp.foe.dormant = false;
        sp.foe.hp = sp.foe.maxHp = 9000;
      });
    }
    const v = C[V[k % V.length]];
    if (v && !v.dead && !v.gone) {
      v.hp = 1;
      G.lockOn(v);
      this.victim = v;
    }
  },
  // he looks at somebody, and stays alive
  aim() {
    const p = G.player;
    p.hp = p.maxHp;
    if (!p.lock || p.lock.dead || p.lock.gone) {
      const f = G.pickTarget();
      if (f) G.lockOn(f);
    }
  },
  async calm(s = 25) {
    const t = performance.now();
    while ((Work.q.length || Work.waiting || (World.jobs && World.jobs.size)) && performance.now() - t < s * 1000) await this.rest(20);
  },
  // the dearest parts of the picture just drawn (Perf.ms holds it until the next begins)
  why() {
    const m = Perf.ms,
      N = Perf.names;
    let a = -1,
      b = -1;
    for (let i = 0; i < N.length; i++)
      if (a < 0 || m[i] > m[a]) (b = a), (a = i);
      else if (b < 0 || m[i] > m[b]) b = i;
    return a < 0 ? '' : `${N[a]} ${m[a].toFixed(0)}` + (b >= 0 && m[b] >= 1 ? `, ${N[b]} ${m[b].toFixed(0)}` : '');
  },
  // …and what else it was: asked before the next picture begins
  cause() {
    const T = this.T,
      c = [];
    if (T.fresh.length) c.push('first draw of ' + [...new Set(T.fresh)].join(' '));
    if (T.held.length) c.push('held up by ' + T.held.slice(0, 4).join(', '));
    if (T.sent > 1e6) c.push(`an upload of ${round(T.sent / 1024)} KB${T.bigBy ? ' (' + T.bigBy + ')' : ''}`);
    if (this.decodes) c.push('a decode');
    if (this.swept) c.push('a collection');
    c.push(this.why());
    return c.join('; ');
  },
  late(ms, js) {
    const S = this.slow;
    this.slowN = (this.slowN || 0) + 1;
    if (S.length >= 40 && ms <= S[S.length - 1][0]) return;
    S.push([ms, js, this.cause(), this.word]);
    S.sort((a, b) => b[0] - a[0]);
    if (S.length > 40) S.length = 40;
  },
  // ───── from the first call on (in place of Probe.hook): how large things are, what every target carries, what is sent, and every new way to draw
  tap() {
    const g = gl,
      P = WebGL2RenderingContext.prototype,
      B = { [g.RGBA32F]: 16, [g.RGBA16F]: 8, [g.R8]: 1, [g.RG8]: 2, [g.R16F]: 2, [g.RG16F]: 4, [g.R32F]: 4, [g.DEPTH_COMPONENT16]: 2 },
      T = (this.T = { real: {}, hold: {}, tex: new Map(), size: new Map(), fbs: new Map(), outs: new Map(), fbi: new Map(), vaos: new Map(), ids: new Map(), seen: new Set(), firsts: [], fresh: [], held: [], fb: null, at: null, vao: null, blend: 0, eq: [32774, 32774], fn: [1, 0, 1, 0], bk: 0, bs: '', mask1: 0, progs: 0, sent: 0, touched: 0, big: 0, bigBy: '' }),
      id = s => T.ids.get(s) || (T.ids.set(s, T.ids.size + 1), T.ids.size),
      lay = i => {
        const v = T.vaos.get(T.vao) || T.vaos.set(T.vao, { a: [], key: 0, s: '' }).get(T.vao);
        v.key = 0;
        return (v.a[i] ||= { on: 0, d: 0, s: '', w: 0 });
      },
      att = (a, o, l = 0) => {
        const m = T.fbs.get(T.at) || T.fbs.set(T.at, {}).get(T.at),
          t = T.tex.get(o);
        m[a] = t ? [max(1, t[0] >> l), max(1, t[1] >> l), t[2], t[3]] : null;
        T.fbi.delete(T.at);
      },
      bytes = (d, n) => (typeof d === 'number' ? d : !d ? 0 : n ? n * d.BYTES_PER_ELEMENT : d.byteLength),
      // what is sent with a call; the largest of a picture is kept with the line that sent it, if it is large
      up = (k, b, all) => {
        T.sent += b;
        T.touched += all === undefined ? b : all;
        if (b > T.big && b > 3e5) (T.big = b), (T.bigBy = k + ' ' + round(b / 1024) + ' KB at ' + Perf.line(3));
      },
      views = function () {
        for (const x of arguments) if (ArrayBuffer.isView(x)) up('compressedTexSubImage', x.byteLength);
      },
      size = (t, f, w, h) => T.tex.set(T.hold[t], [w, h, B[f] || 4, f]),
      pre = {
        bindTexture: (t, o) => (T.hold[t] = o),
        bindRenderbuffer: (t, o) => (T.hold[t] = o),
        bindBuffer: (t, o) => (T.hold[t] = o),
        bindVertexArray: v => (T.vao = v),
        enableVertexAttribArray: i => (lay(i).on = 1),
        disableVertexAttribArray: i => (lay(i).on = 0),
        vertexAttribDivisor: (i, d) => (lay(i).d = d),
        vertexAttribPointer: (i, n, t, z, st) => Object.assign(lay(i), { s: `${n} ${t} ${z ? 1 : 0} ${st}`, w: 0 }),
        vertexAttribIPointer: (i, n, t, st) => Object.assign(lay(i), { s: `${n} ${t} 0 ${st}`, w: 1 }),
        enable: c => c === 3042 && ((T.blend = 1), (T.bk = -1)),
        disable: c => c === 3042 && ((T.blend = 0), (T.bk = -1)),
        blendEquation: e => ((T.eq = [e, e]), (T.bk = -1)),
        blendEquationSeparate: (a, b) => ((T.eq = [a, b]), (T.bk = -1)),
        blendFunc: (a, b) => ((T.fn = [a, b, a, b]), (T.bk = -1)),
        blendFuncSeparate: (a, b, c, d) => ((T.fn = [a, b, c, d]), (T.bk = -1)),
        drawBuffers: l => (T.outs.set(T.fb, l.slice()), T.fbi.delete(T.fb)),
        bindFramebuffer: (t, f) => ((T.at = f), t !== g.READ_FRAMEBUFFER && (T.fb = f)),
        texStorage2D: (t, l, f, w, h) => size(t, f, w, h),
        texStorage3D: (t, l, f, w, h) => size(t, f, w, h),
        texImage2D: function (t, l, f, w, h) {
          if (arguments.length > 8) size(t, f, w, h);
        },
        renderbufferStorage: (t, f, w, h) => size(t, f, w, h),
        framebufferTexture2D: (t, a, _, o, l) => att(a, o, l),
        framebufferTextureLayer: (t, a, o, l) => att(a, o, l),
        framebufferRenderbuffer: (t, a, _, o) => att(a, o),
        bufferData: (t, d, u, o, n) => {
          const b = bytes(d, n);
          T.size.set(T.hold[t], b);
          if (typeof d !== 'number') up('bufferData', b);
        },
        bufferSubData: (t, at, d, o, n) => {
          up('bufferSubData', bytes(d, n), T.size.get(T.hold[t]) || 0);
        },
        texSubImage2D: function (t, l, x, y, w, h, f, ty) {
          if (arguments.length < 9) return;
          up('texSubImage2D', w * h * (ty === g.FLOAT ? 4 : ty === g.HALF_FLOAT ? 2 : 1) * (f === g.RGBA ? 4 : f === g.RG ? 2 : 1));
        },
        texSubImage3D: (t, l, x, y, z, w, h, d, f) => {
          up('texSubImage3D', w * h * d * (f === g.RGBA ? 4 : 1));
        },
        compressedTexSubImage2D: views,
        compressedTexSubImage3D: views,
      };
    // (all of it behind the guards of core/many.js, where only what truly goes to the card arrives: Many.door)
    for (const k in pre) {
      const f = pre[k],
        at = Probe.door(k);
      T.real[k] = Object.hasOwn(at, k) ? at[k] : P[k];
      at[k] = function () {
        f.apply(null, arguments);
        return T.real[k].apply(g, arguments);
      };
    }
    // what can hold a picture up by itself is timed, call by call: whatever asks for an answer, makes room on the card or builds a program
    for (const k of Object.getOwnPropertyNames(P)) {
      const d = Object.getOwnPropertyDescriptor(P, k);
      if (typeof d.value !== 'function' || !/^(get|is(?!ContextLost)|check|create|clientWait|finish|readPixels|texStorage|texImage|renderbufferStorage|framebuffer|compile|link|generateMipmap|copyTex|blitFramebuffer)/.test(k)) continue;
      // (through T.real in every case, so that `dumb` can take the card away from under it)
      const at = Probe.door(k),
        tracked = k in T.real,
        inner = tracked ? T.real[k] : null,
        timed = function () {
          const t = performance.now(),
            r = (inner || T.real[k]).apply(g, arguments),
            ms = performance.now() - t;
          if (ms >= 3) T.held.push(k + ' ' + round(ms));
          return r;
        };
      if (tracked) T.real[k] = timed;
      else (T.real[k] = Object.hasOwn(at, k) ? at[k] : d.value), (at[k] = timed);
    }
    // a way to draw: the program, what it draws into, the layout of the vertices, how it is blended. The driver builds each to order at its first draw
    const way = (p, kd) => {
      let fi = T.fbi.get(T.fb);
      if (!fi) {
        const f = T.fbs.get(T.fb) || {},
          col = (T.outs.get(T.fb) || [36064]).map(c => (c && f[c] ? f[c][3] : 0));
        while (col.length && !col[col.length - 1]) col.pop();
        T.fbi.set(T.fb, (fi = { s: col.join(',') + '|' + (f[36096] ? f[36096][3] : ''), multi: col.length > 1 ? 1 : 0, k: 0 }));
        fi.k = id('f' + fi.s);
      }
      const v = T.vaos.get(T.vao);
      if (v && !v.key)
        v.key = id(
          'v' +
            (v.s = v.a
              .map((q, i) => (q && q.on ? `${i} ${q.s} ${q.d} ${q.w}` : ''))
              .filter(Boolean)
              .join(';')),
        );
      if (T.bk < 0) T.bk = T.blend ? id('b' + (T.bs = [T.eq[0], T.fn[0], T.fn[1], T.eq[1], T.fn[2], T.fn[3]].join(' '))) : 0;
      return ((((p.wid || (p.wid = ++T.progs)) * 4096 + fi.k) * 4096 + (v ? v.key : 0)) * 4096 + T.bk) * 8 + (T.mask1 & fi.multi) * 4 + kd;
    };
    const first = (p, kd, call) => {
      const fi = T.fbi.get(T.fb),
        v = T.vaos.get(T.vao);
      let ms = 0;
      if (this.dumbed) call();
      else {
        g.getError();
        const t = performance.now();
        call();
        g.getError();
        ms = performance.now() - t;
      }
      const f = Warm.busy ? this.warmed : ((this.t.title ? this.later : this.first)[p.name] ||= [0, 0]);
      f[0] += ms;
      f[1]++;
      // (as a row of core/warm_list.js, so that it can be put there)
      if (this.fighting && !Warm.busy) T.firsts.push([p.name, ms, JSON.stringify([p.name, fi.s, v ? v.s : '', T.blend ? T.bs : '', T.mask1 & fi.multi, kd]), this.word, this.partOff ? 1 : 0]), T.fresh.push(p.name);
    };
    for (const k of this.DRAWS) {
      const kd = k === 'drawArrays' ? 0 : /Arrays/.test(k) ? 1 : 2;
      const at = Probe.door(k);
      T.real[k] = at[k]; // as initGL has made them: they send the uniforms first
      at[k] = (a, b, c, d, e) => {
        const p = Program.cur,
          r = T.real[k];
        if (p && p.name && T.fb) {
          const w = way(p, kd);
          if (!T.seen.has(w)) return T.seen.add(w), first(p, kd, () => r(a, b, c, d, e));
        }
        r(a, b, c, d, e);
      };
    }
    const y = caps.multi,
      x = caps.dbi;
    for (const k of ['multiDrawElementsWEBGL', 'multiDrawElementsInstancedWEBGL']) {
      if (!y || !y[k]) continue;
      const many = y[k];
      T.real[k] = (...a) => many.apply(y, a);
      y[k] = (...a) => {
        const p = Program.cur;
        if (p && p.name && T.fb) {
          const w = way(p, 2);
          if (!T.seen.has(w)) return T.seen.add(w), first(p, 2, () => T.real[k](...a));
        }
        T.real[k](...a);
      };
    }
    if (x && x.colorMaskiOES) {
      const m = x.colorMaskiOES;
      x.colorMaskiOES = function (i, r) {
        if (i === 1) T.mask1 = r ? 0 : 1;
        return m.apply(x, arguments);
      };
    }
    // a decode holds the page up where it lands
    const A = window.AudioContext || window.webkitAudioContext,
      note = f =>
        function () {
          Probe.decodes++;
          const r = f.apply(this, arguments);
          if (r && r.then) r.then(() => Probe.decodes++, () => 0);
          return r;
        };
    if (A && A.prototype.decodeAudioData) A.prototype.decodeAudioData = note(A.prototype.decodeAudioData);
    if (window.createImageBitmap) window.createImageBitmap = note(window.createImageBitmap);
  },
  // nothing reaches the card from here on but what makes things or answers: for machines whose card is a program (tests/budget.mjs does the same)
  dumb() {
    const g = gl,
      P = WebGL2RenderingContext.prototype,
      T = this.T,
      no = () => {};
    for (const k of Object.getOwnPropertyNames(P)) {
      const d = Object.getOwnPropertyDescriptor(P, k);
      if (typeof d.value !== 'function' || /^(get(?!BufferSub)|is|check|create|fence|client|constructor|texStorage|renderbufferStorage|framebuffer|bindTexture|bindFramebuffer|bindRenderbuffer|compile|link|shaderSource|attach|bindAttrib|useProgram|uniform1i)/.test(k)) continue;
      if (this.DRAWS.includes(k)) T.real[k] = () => Program.flush();
      else if (k in T.real) T.real[k] = no;
      else Probe.door(k)[k] = no;
    }
    for (const k of ['multiDrawElementsWEBGL', 'multiDrawElementsInstancedWEBGL']) if (T.real[k]) T.real[k] = no;
    this.dumbed = true;
  },
  // every call counted, as tests/budget.mjs counts them: on for the pictures that are counted, then off again
  count(on) {
    const g = gl,
      P = WebGL2RenderingContext.prototype,
      T = this.T,
      C = (this.C = this.C || { calls: 0, asks: 0, passes: 0, moved: 0, points: 0, draws: 0, dom: 0, was: null, open: null, fb: null, mo: null, many: null, who: {}, pics: 0 });
    if (!on) {
      if (!C.was) return;
      C.close();
      for (const k in C.was) {
        const at = Probe.door(k);
        C.was[k] ? (at[k] = C.was[k]) : delete at[k];
      }
      for (const k in C.many) caps.multi[k] = C.many[k];
      C.was = C.many = null;
      C.mo.disconnect();
      return;
    }
    C.was = {};
    C.open = null;
    C.calls = C.asks = C.passes = C.moved = C.points = C.draws = C.dom = C.view = 0;
    // a pass is over: what a tile renderer had to load for it and has to store after it
    C.close = () => {
      const o = C.open;
      C.open = null;
      if (!o || !o.drawn) return;
      const m = o.f ? T.fbs.get(o.f) || {} : { c: [g.drawingBufferWidth, g.drawingBufferHeight, 4] };
      C.passes++;
      let px = 0;
      for (const a in m) {
        if (!m[a]) continue;
        const dep = +a === g.DEPTH_ATTACHMENT;
        C.moved += m[a][0] * m[a][1] * m[a][2] * ((dep ? o.keepD : o.keepC) + (dep ? o.loadD : o.loadC));
        px = max(px, m[a][0] * m[a][1]);
      }
      C.points += o.px ? min(px, o.px) : px; // (the part of the target that was drawn into: its viewport)
    };
    for (const k of Object.getOwnPropertyNames(P)) {
      const d = Object.getOwnPropertyDescriptor(P, k);
      if (typeof d.value !== 'function' || k === 'constructor') continue;
      const at = Probe.door(k),
        was = (C.was[k] = Object.hasOwn(at, k) ? at[k] : null),
        f = was || d.value,
        drawn = this.DRAWS.includes(k),
        ask = /^(get(?!Extension)|is(?!Context)|check|clientWait|fenceSync|finish)/.test(k) && !(k === 'isEnabled' && typeof Many !== 'undefined' && Many.on); // (many.js answers that one itself)
      at[k] = function (...a) {
        C.calls++;
        if (ask || (k === 'readPixels' && !T.hold[g.PIXEL_PACK_BUFFER])) C.asks++, (C.who[k] = (C.who[k] || 0) + 1);
        const o = C.open;
        if (k === 'bindFramebuffer') {
          if (a[0] !== g.READ_FRAMEBUFFER && (a[1] !== C.fb || !o)) {
            C.close();
            C.fb = a[1];
            C.open = { f: C.fb, drawn: 0, keepC: 1, keepD: 1, loadC: 1, loadD: 1 };
          }
        } else if (k === 'viewport') C.view = a[2] * a[3];
        else if (drawn || k === 'blitFramebuffer') {
          if (o) (o.drawn = 1), C.view > (o.px || 0) && (o.px = C.view);
          if (drawn) C.draws++;
        } else if (k === 'clear' && o && !o.drawn) {
          if (a[0] & g.DEPTH_BUFFER_BIT) o.loadD = 0;
          if (a[0] & g.COLOR_BUFFER_BIT) o.loadC = 0;
        } else if (k === 'clearBufferfv' && o && !o.drawn) a[0] === g.COLOR ? (o.loadC = 0) : (o.loadD = 0);
        else if (k === 'invalidateFramebuffer' && o) {
          const dep = a[1].includes(g.DEPTH_ATTACHMENT),
            col = a[1].some(x => x !== g.DEPTH_ATTACHMENT);
          if (o.drawn) dep && (o.keepD = 0), col && (o.keepC = 0);
          else dep && (o.loadD = 0), col && (o.loadC = 0);
        }
        return f.apply(g, a);
      };
    }
    const y = caps.multi;
    C.many = {};
    for (const k of ['multiDrawElementsWEBGL', 'multiDrawElementsInstancedWEBGL']) {
      if (!y || !y[k]) continue;
      const many = (C.many[k] = y[k]);
      y[k] = (...a) => {
        C.calls++;
        C.draws++;
        const o = C.open;
        if (o) (o.drawn = 1), C.view > (o.px || 0) && (o.px = C.view);
        return many.apply(y, a);
      };
    }
    C.mo = C.mo || new MutationObserver(l => (C.dom += l.length));
    C.mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  },
  // ───── pictures
  // one picture of the fight and what it took. g: ms since the one before. how: 1 it is waited for, 2 it is counted
  pic(S, g, how) {
    const T = this.T,
      m = !!performance.memory,
      h = m ? performance.memory.usedJSHeapSize : 0,
      t = performance.now();
    T.sent = T.touched = T.big = this.decodes = this.swept = this.drawn = T.fresh.length = T.held.length = 0;
    T.bigBy = '';
    App.frame(min(0.05, g / 1000));
    const js = performance.now() - t;
    if (how === 1) {
      this.sync();
      S.wait += performance.now() - t - js;
    }
    if (m) {
      const h2 = performance.memory.usedJSHeapSize;
      if (h2 >= h) (S.made += h2 - h), S.clean++;
      else S.swept++, (this.swept = 1);
    }
    if (S.t && S.pics < S.t.length) (S.t[S.pics] = js), S.pm.set(Perf.ms, S.pics * 128);
    S.pics++;
    S.js += js;
    S.dr += this.drawn;
    if (js > S.most) S.most = js;
    S.sent += T.sent;
    S.touched += T.touched;
    if (T.sent > S.sentMost) S.sentMost = T.sent;
    if (T.touched > S.touchedMost) S.touchedMost = T.touched;
    if (how === 2) {
      const C = this.C;
      C.close();
      S.calls += C.calls;
      if (C.calls > S.callsMost) S.callsMost = C.calls;
      S.asks += C.asks;
      S.passes += C.passes;
      if (C.passes > S.passesMost) S.passesMost = C.passes;
      S.moved += C.moved;
      if (C.moved > S.movedMost) S.movedMost = C.moved;
      S.points += C.points;
      S.draws += C.draws;
      S.tris += Mesh.tris;
      C.calls = C.asks = C.passes = C.moved = C.points = C.draws = 0;
      C.pics++;
    }
    if (S.pics % 32 === 0) this.aim();
    return js;
  },
  // the fight for so many seconds: at the screen's own pace, or (&step) sixty pictures for each, one after the other. keep: every picture's times are kept
  go(secs, how = 0, keep = false) {
    const S = { n: 0, sec: 0, late: 0, uneven: 0, gap: 0, pics: 0, js: 0, most: 0, dr: 0, wait: 0, page: 0, pn: 0, made: 0, clean: 0, swept: 0, over: 0, sent: 0, sentMost: 0, touched: 0, touchedMost: 0, calls: 0, callsMost: 0, asks: 0, passes: 0, passesMost: 0, moved: 0, movedMost: 0, points: 0, draws: 0, tris: 0, dom: 0, held: 0, t: null, pm: null },
      nth = this.nth,
      beat = this.beat,
      slow = (nth + 0.5) * beat + 1,
      B = this.buf || (this.buf = { t: new Float32Array(720), pm: new Float32Array(720 * 128) });
    if (keep) (S.t = B.t), (S.pm = B.pm);
    this.cur = S;
    if (how === 2) this.count(true);
    const done = () => {
      if (how === 2) (S.dom = this.C.dom), this.count(false);
      if (keep) this.stats(S);
      this.cur = null;
      return S;
    };
    if (this.arg.step)
      return (async () => {
        for (let i = round(secs * 60); i > 0 && !this.halt; i--) {
          const js = this.pic(S, 1000 / 60, how);
          if (js > 25) S.over++, this.fighting && this.late(js, js);
          if (i % 4 === 0) await this.rest(0);
        }
        await this.rest(0);
        return done();
      })();
    return new Promise(end => {
      let was = 0,
        prev = 0,
        left = secs * 1000,
        js = 0;
      const turn = now => {
        if (this.halt) return end(done());
        if (gl.isContextLost()) return (this.halt = 'the card gave up'), end(done());
        const g = was ? now - was : 0;
        if (was && g < (nth - 0.5) * beat) return void requestAnimationFrame(turn); // not this turn: a screen of 120 shows every second one
        was = now;
        if (g > 400) return (prev = 0), void requestAnimationFrame(turn); // somebody looked away
        if (g) {
          S.n++;
          S.sec += g;
          left -= g;
          if (g > slow) S.late++;
          if (g > slow || js > 25) S.over++, this.fighting && this.late(g, js);
          if (prev && abs(g - prev) > 6) S.uneven++;
          if (g > S.gap) S.gap = g;
        }
        prev = g;
        if (left <= 0) return end(done());
        js = this.pic(S, g || nth * beat, how);
        // what the page takes after the picture, before anything else gets a turn: its layout and painting
        this.pend = performance.now();
        this.port.postMessage(0);
        requestAnimationFrame(turn);
      };
      requestAnimationFrame(turn);
    });
  },
  // of the pictures kept: the middle one, the 99th of a hundred, and the same for every part
  stats(S) {
    const n = min(S.pics, S.t.length),
      q = (a, k) => (a.length ? a[min(a.length - 1, floor(a.length * k))] : 0),
      t = S.t.slice(0, n).sort(),
      col = new Float32Array(n),
      P = [];
    S.p50 = q(t, 0.5);
    S.p99 = q(t, 0.99);
    // (without its longest twentieth: what one bout is held against another by, for a single stall would outweigh any part)
    const m = max(1, floor(n * 0.95));
    S.trim = 0;
    for (let i = 0; i < m && i < n; i++) S.trim += t[i] / m;
    for (let i = 0; i < Perf.names.length; i++) {
      let s = 0,
        mx = 0;
      for (let j = 0; j < n; j++) {
        const v = S.pm[j * 128 + i];
        col[j] = v;
        s += v;
        if (v > mx) mx = v;
      }
      if (!(s > 0)) continue;
      col.sort();
      P.push([Perf.names[i], s / n, q(col, 0.99), mx]);
    }
    S.parts = P.sort((a, b) => b[1] - a[1]);
    S.t = S.pm = null;
  },
  // ───── a long fight: what lies about, and what a picture costs as it gathers
  census() {
    const n = f => {
      try {
        const v = f();
        return typeof v === 'number' ? v : -1;
      } catch (e) {
        return -1;
      }
    };
    return {
      foes: n(() => G.foes.filter(f => !f.gone && !f.dead).length),
      dead: n(() => G.foes.filter(f => f.dead && !f.gone).length),
      wounds: n(() => Wounds.hides.reduce((s, h) => s + (h.on ? h.w.slice(0, h.n).filter(w => w.on).length : 0), 0)),
      hides: n(() => Wounds.hides.filter(h => h.on).length),
      pieces: n(() => Debris.pieces.length),
      tissue: n(() => Tissue.live),
      drops: n(() => Spill.live),
      pours: n(() => Spill.pours.length),
      marks: n(() => Stains.n),
      pools: n(() => Stains.pools.length),
      walls: n(() => WallMarks.n),
      fires: n(() => Fire.l.length),
      runs: n(() => Runs.l.length),
      drawn: n(() => R.actors.length),
    };
  },
  async long(secs, M) {
    const rows = [];
    let t = 0,
      kills = 1;
    const slice = async (phase, fight) => {
      this.say(`${phase}, ${t} s`);
      if (fight) this.turnover(kills++);
      // (&flare: every ten seconds a lamp's worth of oil is spilt before him, as when a jar breaks; his lantern's flare sets it alight)
      if (fight && this.arg.flare && kills % 2 === 0) {
        const p = G.player,
          y = p.yaw || 0;
        try {
          Spill.burst([p.pos[0] + sin(y) * 1.6, p.pos[1] + 0.6, p.pos[2] + cos(y) * 1.6], [0, 0.6, 0], { blood: 'oil', amount: 0.7, speed: 2, wide: 1 });
        } catch (e) {}
      }
      const a = await this.go(4.2, 0, true),
        c = await this.go(0.8, 2),
        r = this.row({ key: 'all', name: phase, a, b: null, c });
      r.t = t += 5;
      r.phase = phase;
      r.parts = r.parts.slice(0, 16);
      r.lies = this.census();
      if (!this.dumbed) {
        const e = gl.getError();
        if (e) M.gl.push(`0x${e.toString(16)} ${phase} at ${t} s`);
      }
      rows.push(r);
      this.done++;
    };
    this.whole = secs / 5 + 14;
    this.done = 0;
    for (let i = 0; i < 4 && !this.halt; i++) await slice('alone');
    this.cast = this.foes.map(() => null);
    this.turnover(0);
    for (let i = 0; i < 300 && this.cast.includes(0); i++) await this.rest(30);
    for (let i = 0; i < secs / 5 && !this.halt; i++) await slice('fight', true);
    // the creatures go, what they left stays
    G.clearFoes();
    this.cast = [];
    for (let i = 0; i < 4 && !this.halt; i++) await slice('alone, with what lies there');
    Wounds.setLevel('none');
    Wounds.setLevel('full');
    for (let i = 0; i < 4 && !this.halt; i++) await slice('alone, the ground wiped');
    return rows;
  },
  // its page: a line for every twenty seconds
  longPage(rows, M) {
    const L = [],
      f = v => (v === undefined || isNaN(v) ? '?' : abs(v) < 9.95 ? v.toFixed(1) : v.toFixed(0)),
      k = v => (v === undefined || isNaN(v) ? '?' : String(round(v))),
      av = (R, key) => R.reduce((s, r) => s + (r[key] || 0), 0) / max(1, R.length),
      mx = (R, key) => max(...R.map(r => r[key] || 0)),
      lies = (R, key) => k(av(R.map(r => r.lies), key));
    L.push(
      `${M.region}, seed ${this.arg.seed}; ${this.arg.step ? 'in steps of a sixtieth' : "at the screen's own pace"}${this.dumbed ? ', nothing reaches the card' : ''}; drawn ${R.main ? R.main.w + 'x' + R.main.h : '?'}; ${LEVEL[App.q]}; sound ${M.sound}${this.halt ? '; ' + this.halt : ''}`,
      '',
      'A LONG FIGHT (everything on; one falls and one comes every five seconds; a line for every twenty)',
      ' seconds: script (99th, most) | calls, KB sent, KB touched, draws, k triangles, passes | garbage KB' + (rows[0] && rows[0].fps ? ' | a second, late, held after' : '') + ' | lying: pieces, tissue, drops, pours, marks, pools, on walls, fires | foes, dead, wounds',
    );
    for (let i = 0; i < rows.length; i += 4) {
      const R = rows.slice(i, i + 4),
        r = R[0];
      L.push(
        ` ${String(r.t - 5).padStart(3)}-${String(R[R.length - 1].t).padEnd(3)} ${r.phase}: ${f(av(R, 'js'))} (${f(mx(R, 'p99'))}, ${f(mx(R, 'most'))}) | ${k(av(R, 'calls'))}, ${k(av(R, 'sent'))}, ${k(av(R, 'touched'))}, ${k(av(R, 'draws'))}, ${k(av(R, 'tris'))}, ${f(av(R, 'passes'))} | ${r.garbage === undefined ? '?' : k(av(R, 'garbage'))}` +
          (r.fps ? ` | ${f(av(R, 'fps'))}, ${k(R.reduce((s, x) => s + x.late, 0))}, ${f(av(R, 'after'))}` : '') +
          ` | ${['pieces', 'tissue', 'drops', 'pours', 'marks', 'pools', 'walls', 'fires'].map(q => lies(R, q)).join(', ')} | ${lies(R, 'foes')}, ${lies(R, 'dead')}, ${lies(R, 'wounds')}`,
      );
    }
    // the first minute of the fight against its last, and the hero alone before against after
    const F = rows.filter(r => r.phase === 'fight'),
      n = min(12, F.length >> 1),
      a = F.slice(0, n),
      b = F.slice(-n),
      pc = key => {
        const x = av(a, key),
          y = av(b, key);
        return `${key === 'js' ? 'script' : key} ${f(x)} → ${f(y)} (${x ? (y >= x ? '+' : '') + round((100 * (y - x)) / x) + '%' : '?'})`;
      },
      part = R => {
        const m = new Map();
        for (const r of R) for (const p of r.parts) m.set(p[0], (m.get(p[0]) || 0) + p[1] / R.length);
        return m;
      };
    if (n) {
      const pa = part(a),
        pb = part(b),
        d = [...new Set([...pa.keys(), ...pb.keys()])].map(q => [q, (pb.get(q) || 0) - (pa.get(q) || 0), pa.get(q) || 0, pb.get(q) || 0]).sort((x, y) => abs(y[1]) - abs(x[1]));
      L.push('', `THE FIRST ${n * 5} s OF THE FIGHT AGAINST ITS LAST ${n * 5}: ` + ['js', 'p99', 'calls', 'sent', 'touched', 'draws', 'tris', 'garbage'].filter(q => a[0][q] !== undefined).map(pc).join(' · '));
      L.push(' script by part, what changed most: ' + d.slice(0, 8).map(x => `${x[0]} ${x[2].toFixed(2)} → ${x[3].toFixed(2)}`).join(' · '));
    }
    const alone = ph => rows.filter(r => r.phase === ph),
      A0 = alone('alone'),
      A1 = alone('alone, with what lies there'),
      A2 = alone('alone, the ground wiped');
    if (A0.length && A1.length)
      L.push(
        ' the hero alone, before → with what lies there → the ground wiped: ' +
          ['js', 'calls', 'sent', 'touched', 'draws', 'tris', 'garbage']
            .filter(q => A0[0][q] !== undefined)
            .map(q => `${q === 'js' ? 'script' : q} ${f(av(A0, q))} → ${f(av(A1, q))} → ${A2.length ? f(av(A2, q)) : '?'}`)
            .join(' · '),
      );
    const S = this.slow;
    L.push('', `PICTURES OVER 25 ms: ${this.slowN || 0}${S.length ? ' (ms: what it was; when)' : ''}`);
    for (const s of S.slice(0, 12)) L.push(` ${k(s[0])}: ${s[2]}; ${s[3].toLowerCase()}`);
    const N = this.T.firsts;
    L.push('', `FIRST DRAWS in the fight: ${N.length}`);
    for (const x of N.slice(0, 12)) L.push(` ${x[2]}${x[1] ? ' ' + f(x[1]) + ' ms' : ''} (${x[3].toLowerCase()})`);
    if (M.gl.length) L.push(`THE CARD REFUSED SOMETHING (gl.getError): ${M.gl.join(', ')}`);
    if (M.err) L.push(`an error in play during "${M.err}" (the fight went on)`);
    return L;
  },
  // ───── heat: the same work again. [a sum in script, a drawing on the card], in ms
  heat() {
    const g = gl,
      F = this.sumF || (this.sumF = new Float32Array(3000));
    const sum = n => {
      const t = performance.now();
      let s = 0;
      F.fill(0);
      for (let k = 0; k < n; k++)
        for (let i = 0; i < 3000; i++) {
          F[i] = F[i] * 0.97 + Math.sqrt(i + k) * 0.1;
          s += F[i] > 5 ? 1 : 0.5;
        }
      return performance.now() - t + s * 1e-12;
    };
    // long enough for a clock of whole milliseconds
    if (!this.sumN) this.sumN = clamp(round((900 * 40) / max(1, sum(900))), 900, 40000);
    const cpu = min(sum(this.sumN), sum(this.sumN), sum(this.sumN));
    if (this.dumbed) return [cpu, 0];
    // a square of 512 points laid over itself many times, each time with a little arithmetic; blended, so that no layer can be passed over
    let P = this.paint;
    if (!P) {
      const sh = (t, s) => {
        const o = g.createShader(t);
        g.shaderSource(o, '#version 300 es\n' + s);
        g.compileShader(o);
        return o;
      };
      const p = g.createProgram();
      g.attachShader(p, sh(g.VERTEX_SHADER, 'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}'));
      g.attachShader(p, sh(g.FRAGMENT_SHADER, 'precision highp float;uniform float k;out vec4 o;void main(){vec2 u=gl_FragCoord.xy*.01;float a=k;for(int i=0;i<24;i++){a+=sin(u.x*1.3+a)*cos(u.y*1.7-a);u=u.yx*1.01+a*.01;}o=vec4(fract(a),u,1.)*.02;}'));
      g.linkProgram(p);
      const t = g.createTexture();
      g.activeTexture(g.TEXTURE15);
      g.bindTexture(g.TEXTURE_2D, t);
      g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, 512, 512);
      const f = g.createFramebuffer();
      g.bindFramebuffer(g.FRAMEBUFFER, f);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0);
      g.bindTexture(g.TEXTURE_2D, null);
      Program.bound[15] = null;
      P = this.paint = { p, f, k: g.getUniformLocation(p, 'k'), n: 0 };
    }
    // (the state is left as a picture leaves it: nothing blended, nothing tested, and the renderer is told that its program is no longer the one in use)
    const lay = n => {
      g.bindFramebuffer(g.FRAMEBUFFER, P.f);
      g.viewport(0, 0, 512, 512);
      g.useProgram(P.p);
      Program.cur = null;
      g.disable(g.DEPTH_TEST);
      g.disable(g.CULL_FACE);
      g.enable(g.BLEND);
      g.blendFunc(g.ONE, g.ONE);
      g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, this.one);
      const t = performance.now();
      for (let i = 0; i < n; i++) {
        g.uniform1f(P.k, i * 0.37);
        fsTri();
      }
      g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, this.one);
      const ms = performance.now() - t;
      g.disable(g.BLEND);
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      return ms;
    };
    if (!P.n) P.n = clamp(round((12 * 60) / max(1, lay(12))), 4, 400);
    return [cpu, min(lay(P.n), lay(P.n))];
  },
  // ───── the card alone: one picture of the fight as it stands, played flat out, whole and with parts left out
  async flat() {
    this.say('The card alone');
    const draw = () => R.render(G.focus || G.player.pos),
      L = this.record(() => (draw(), G.update(1 / 60), draw())),
      every = this.list(L),
      T = {},
      base = [],
      less = async (k, keep) => (T[k] = await this.clock(this.list(L, keep), 150)),
      drawn = L.filter(c => c.drawn),
      has = new Set(drawn.map(c => c.pass)),
      kinds = new Set(L.map(c => c.kind).filter(Boolean)),
      F = { passes: [], kinds: [], gore: [], T, base };
    await this.clock(every, 100);
    base.push(await this.clock(every, 150));
    for (const k of ['history', 'shadow', 'haze', 'mirror', 'contact', 'glow', 'sprites', 'grade', 'screen', 'ripple', 'join', 'other']) if (has.has(k)) await less(k, c => c.pass !== k), F.passes.push(k);
    base.push(await this.clock(every, 150));
    for (const k of ['bodies', 'ground', 'plants', 'things', 'under', 'water', 'sky', 'far', 'rest']) if (kinds.has(k)) await less(k, c => c.kind !== k), F.kinds.push(k);
    // what a fight adds, by the programs that draw it (wounds.js, tissue.js, section.js, spill.js)
    for (const [k, re] of [
      ['wounded bodies', /^(skin|plain)W$/],
      ['pieces', /^(chip|section|tissue|tispic)/],
      ['blood', /^(bead|fluid|pour|stamp|dry|dye|flow|laid|lying|wall|lens|film|cells)/],
    ])
      if (drawn.some(c => re.test(c.prog))) await less(k, c => !re.test(c.prog)), F.gore.push(k);
    base.push(await this.clock(every, 150));
    // the same calls with one triangle each, all in one point: what asking costs. And all the shapes, but no points
    T.calls = await this.clock(this.list(L, null, true, true), 150);
    T.shapes = await this.clock(this.list(L, null, true), 150);
    // (the same again without what carries bytes: for what a KB sent costs, below. All that plays this list comes before anything that may make targets anew)
    const ups = c => /^(bufferData|bufferSubData|texSubImage2D|texSubImage3D|compressedTexSubImage2D|compressedTexSubImage3D)$/.test(c.k);
    T.quiet = await this.clock(this.list(L.filter(c => !ups(c)), null, true, true), 150);
    F.err = gl.getError();
    this.points(true);
    draw();
    draw();
    T.half = await this.clock(this.list(this.record(() => (draw(), draw()))), 150);
    this.points(false);
    draw();
    F.whole = base.reduce((s, v) => s + v, 0) / base.length;
    // ───── what things cost here, one by one
    const g = gl,
      U = (F.unit = {});
    let kb = 0;
    for (const c of L) if (ups(c)) for (const a of c.a) if (ArrayBuffer.isView(a)) kb += a.byteLength;
    U.calls = L.length / 2;
    U.kb = kb / 2048;
    // a call: all of them with one triangle each into one point. A KB sent: the same without what carries bytes, and the difference
    U.call = T.calls / U.calls;
    U.sent = U.kb > 1 ? max(0, T.calls - T.quiet) / U.kb : 0;
    // an ask with nothing before it: the way there and back
    this.sync();
    let t = performance.now();
    for (let i = 0; i < 60; i++) g.getError();
    U.ask = (performance.now() - t) / 60;
    // a pass over a target as large as the drawn picture, with one point drawn: loaded and stored (nothing said), or cleared first and thrown away after
    const P = this.paint;
    if (P && R.main) {
      const mk = () => {
          const tx = g.createTexture();
          g.activeTexture(g.TEXTURE15);
          g.bindTexture(g.TEXTURE_2D, tx);
          g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA16F, R.main.w, R.main.h);
          const f = g.createFramebuffer();
          g.bindFramebuffer(g.FRAMEBUFFER, f);
          g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tx, 0);
          return { tx, f };
        },
        two = [mk(), mk()],
        att = [g.COLOR_ATTACHMENT0],
        pass = said => {
          this.sync();
          const t = performance.now();
          for (let i = 0; i < 30; i++)
            for (const x of two) {
              g.bindFramebuffer(g.FRAMEBUFFER, x.f);
              g.viewport(0, 0, 1, 1);
              if (said) g.clear(g.COLOR_BUFFER_BIT);
              g.useProgram(P.p);
              g.uniform1f(P.k, i);
              fsTri();
              if (said) g.invalidateFramebuffer(g.FRAMEBUFFER, att);
            }
          this.sync();
          return (performance.now() - t) / 60;
        };
      g.bindTexture(g.TEXTURE_2D, null);
      g.disable(g.BLEND);
      g.disable(g.DEPTH_TEST);
      pass(false);
      U.pass = pass(false);
      U.passSaid = pass(true);
      for (const x of two) g.deleteFramebuffer(x.f), g.deleteTexture(x.tx);
      Program.cur = null;
      Program.bound[15] = null;
      g.bindFramebuffer(g.FRAMEBUFFER, null);
    }
    // a first draw: what the driver took to build a way to draw to order, behind the loading page and in the warming
    const ways = [...Object.entries(this.first), ...Object.entries(this.later)].filter(e => e[1][1]),
      n1 = ways.reduce((q, e) => q + e[1][1], 0) + this.warmed[1],
      ms1 = ways.reduce((q, e) => q + e[1][0], 0) + this.warmed[0];
    U.first = n1 ? ms1 / n1 : 0;
    U.firsts = n1;
    U.dear = ways
      .map(e => [e[0], e[1][0] / e[1][1]])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(e => `${e[0]} ${e[1].toFixed(1)}`)
      .join(', ');
    F.err2 = g.getError();
    return F;
  },
  // ───── what is said
  // a bout as numbers, a picture each: the rows of the report
  row(o) {
    const a = o.a,
      b = o.b,
      c = o.c,
      n = S => max(1, S.pics),
      all = [a, b, c].filter(Boolean),
      pics = all.reduce((s, S) => s + S.pics, 0) || 1,
      r = { key: o.key, name: o.name, pics: a.pics, js: a.trim, avg: a.js / n(a), p50: a.p50, p99: a.p99, most: a.most, over: all.reduce((s, S) => s + S.over, 0), parts: a.parts.map(p => [p[0], +p[1].toFixed(3), +p[2].toFixed(2), +p[3].toFixed(1)]) };
    r.sent = all.reduce((s, S) => s + S.sent, 0) / pics / 1024;
    r.sentMost = max(...all.map(S => S.sentMost)) / 1024;
    r.touched = all.reduce((s, S) => s + S.touched, 0) / pics / 1024;
    r.touchedMost = max(...all.map(S => S.touchedMost)) / 1024;
    if (a.clean) (r.garbage = a.made / a.clean / 1024), (r.swept = a.swept);
    if (c) Object.assign(r, { calls: c.calls / n(c), callsMost: c.callsMost, asks: c.asks / n(c), passes: c.passes / n(c), passesMost: c.passesMost, moved: c.moved / n(c) / 1e6, movedMost: c.movedMost / 1e6, points: c.points / n(c) / 1e6, draws: c.draws / n(c), tris: c.tris / n(c) / 1000, dom: c.dom / n(c) });
    if (a.sec) Object.assign(r, { fps: (a.n * 1000) / a.sec, late: a.late, turns: a.n, uneven: (100 * a.uneven) / max(1, a.n), gap: a.gap, after: a.pn ? a.page / a.pn : 0, afterMost: a.held });
    if (b) Object.assign(r, { jsW: b.js / n(b), wait: b.wait / n(b), draw: b.dr / n(b), whole: (b.js + b.wait) / n(b) });
    return r;
  },
  page(rows, heats, F, M) {
    const L = [],
      f = v => (v === undefined || isNaN(v) ? '?' : abs(v) < 9.95 ? v.toFixed(1) : v.toFixed(0)),
      d = v => (v === undefined || isNaN(v) ? '?' : (v > 0 ? '+' : '') + f(v)),
      k = v => (v === undefined || isNaN(v) ? '?' : String(round(v))),
      turn = this.nth * this.beat,
      real = !this.arg.step,
      all = rows.filter(r => r.key === 'all'),
      line = r =>
        ` script ${f(r.js)} (with its longest twentieth ${f(r.avg)}, 99th ${f(r.p99)}, most ${f(r.most)}) | ${k(r.calls)} calls (most ${k(r.callsMost)}), ${f(r.asks)} asks, ${k(r.sent)} KB sent (most ${k(r.sentMost)}), ${k(r.touched)} KB touched (most ${k(r.touchedMost)}), ${f(r.passes)} passes (most ${k(r.passesMost)}), ${f(r.moved)} MB moved (most ${f(r.movedMost)}), ${f(r.points)} M points in its targets, ${k(r.draws)} draws, ${k(r.tris)}k triangles, ${f(r.dom)} changes of the page` +
        (r.garbage !== undefined ? ` | garbage ${k(r.garbage)} KB, ${r.swept} collections in ${r.pics}` : '') +
        ` | ${r.over} over 25 ms` +
        (r.fps ? `\n   ${f(r.fps)} a second, ${r.late} late of ${r.turns}, uneven ${k(r.uneven)}%, longest gap ${k(r.gap)}, held after the picture ${f(r.after)} (most ${f(r.afterMost)})` : '') +
        (r.whole !== undefined ? ` | waited for: script ${f(r.jsW)} (of it drawing ${f(r.draw)}) + card ${f(r.wait)} = ${f(r.whole)} of ${f(turn)}` : '');
    L.push(
      `${M.region}, seed ${this.arg.seed}; ${real ? 'at the screen\'s own pace, a picture every ' + (this.nth > 1 ? this.nth + ' turns' : 'turn') : 'in steps of a sixtieth'}${this.dumbed ? ', nothing reaches the card' : ''}; drawn ${R.main ? R.main.w + 'x' + R.main.h : '?'}, shown ${R.ow}x${R.oh}; ${LEVEL[App.q]}; sound ${M.sound}`,
      `five foes (${this.foes.join(', ')}), one falls and one comes in every bout; ${rows.length} of ${M.bouts} bouts of ${this.arg.secs} s${this.halt ? ', ' + this.halt : ''}; ${round(M.secs)} s in all`,
    );
    if (!all.length) return L;
    L.push('', 'EVERYTHING ON (a picture)');
    for (const r of all) L.push(line(r));
    if (heats.length > 1) {
      const c = heats.map(h => h[0]),
        g = heats.map(h => h[1]),
        up = max(c[c.length - 1] / c[0], g[0] ? g[g.length - 1] / g[0] : 1);
      L.push(` heat: the same sum ${c.map(v => f(v)).join(' → ')} ms${g[0] ? `, the same drawing ${g.map(v => f(v)).join(' → ')} ms` : ''}: ${up > 1.12 ? 'SLOWER, the device is holding itself back' : up > 1.05 ? 'a little slower' : 'steady'}`);
    }
    // each part against everything on, as that was before and after it (so that a device growing warm is not laid at a part's door)
    const base = (r, key) => {
        const i = rows.indexOf(r);
        let a = null,
          b = null;
        for (const q of all) rows.indexOf(q) < i ? (a = q) : b || (b = q);
        if (!a || !b) return (a || b)[key];
        return lerp(a[key], b[key], (i - rows.indexOf(a)) / (rows.indexOf(b) - rows.indexOf(a)));
      },
      main = real && all[0].whole !== undefined ? 'whole' : 'js',
      parts = rows.filter(r => r.key !== 'all').map(r => ({ r, d: r[main] - base(r, main) }));
    parts.sort((x, y) => x.d - y.d);
    if (parts.length) {
      const W = all.map(r => r[main]),
        noise = max(...W) - min(...W),
        D = (r, key) => r[key] - base(r, key);
      L.push('', `WHAT EACH PART COSTS (against everything on; by ${main === 'whole' ? 'script and card on end' : 'script'}, the dearest first)`);
      for (const { r } of parts)
        L.push(
          ` ${this.WITH.test(r.key) ? 'with' : 'without'} ${r.name}: ` +
            (main === 'whole' ? `picture ${d(D(r, 'whole'))} ms (script ${d(D(r, 'jsW'))}, card ${d(D(r, 'wait'))}), then ${f(r.fps)} a second, ${r.late} late, held ${f(r.after)} | ` : '') +
            `script ${d(D(r, 'js'))} (99th ${d(D(r, 'p99'))}) | calls ${d(D(r, 'calls'))}, KB sent ${d(D(r, 'sent'))}, touched ${d(D(r, 'touched'))}, passes ${d(D(r, 'passes'))}, MB moved ${d(D(r, 'moved'))}, M points ${d(D(r, 'points'))}, draws ${d(D(r, 'draws'))}, page ${d(D(r, 'dom'))}` +
            (r.garbage !== undefined ? `, garbage ${d(D(r, 'garbage'))} KB` : ''),
        );
      L.push(` (everything on differed from itself by ${f(noise)} ms: less than that says nothing)`);
    }
    if (M.skipped.length) L.push(` not left out: ${M.skipped.join(', ')}`);
    // the script by part, over the bouts with everything on
    const sum = new Map();
    for (const r of all)
      for (const [name, ms, p99, most] of r.parts) {
        const e = sum.get(name) || sum.set(name, [0, 0, 0]).get(name);
        e[0] += ms / all.length;
        e[1] = max(e[1], p99);
        e[2] = max(e[2], most);
      }
    M.parts = [...sum].map(([name, e]) => [name, +e[0].toFixed(3), +e[1].toFixed(2), +e[2].toFixed(1)]).sort((a, b) => b[1] - a[1]);
    L.push(
      '',
      `SCRIPT BY PART (everything on, ms a picture: average / 99th / most${Perf.torn ? '; ' + Perf.torn + ' pictures ended with a part still open' : ''})`,
      ' ' +
        M.parts
          .filter(p => p[1] >= 0.03 || p[3] >= 3)
          .map(p => `${p[0]} ${p[1].toFixed(2)}/${f(p[2])}/${f(p[3])}`)
          .join(' · '),
    );
    for (const p of M.parts) {
      const i = /^frame(\d+)$/.exec(p[0]);
      if (i && (p[1] >= 0.03 || p[3] >= 3) && Bus.L.frame[+i[1]]) L.push(` ${p[0]} is: ${String(Bus.L.frame[+i[1]].fn).replace(/\s+/g, ' ').slice(0, 110)}`);
    }
    const W = Object.entries((this.C && this.C.who) || {}).sort((a, b) => b[1] - a[1]);
    if (W.length) L.push('', `ASKS that wait for an answer, in ${this.C.pics} counted pictures: ${W.map(w => `${w[0]} ${w[1]}`).join(', ')}`);
    const N = this.T.firsts.filter(x => !x[4]),
      N2 = this.T.firsts.filter(x => x[4]);
    L.push('', `FIRST DRAWS in the fight: ${N.length}${N.length && !this.dumbed ? ', ' + f(N.reduce((s, x) => s + x[1], 0)) + ' ms' : ''}${N2.length ? ` (and ${N2.length} that only a part left out brings about: ${[...new Set(N2.map(x => x[0]))].join(' ')})` : ''}`);
    for (const x of N.slice(0, 16)) L.push(` ${x[2]}${x[1] ? ' ' + f(x[1]) + ' ms' : ''} (${x[3].toLowerCase()})`);
    const S = this.slow.slice().sort((a, b) => b[0] - a[0]);
    L.push('', `PICTURES OVER 25 ms: ${this.slowN || 0}${S.length ? ' (ms: what it was; when)' : ''}`);
    for (const s of S.slice(0, 12)) L.push(` ${k(s[0])}${real ? ' after ' + k(s[1]) + ' of script' : ''}: ${s[2]}; ${s[3].toLowerCase()}`);
    if (F) {
      const b = F.whole,
        minus = l => l.map(q => `${q} ${f(b - F.T[q])}`).join(', ');
      L.push('', 'THE CARD ALONE (one picture of the fight played flat out, ms)', ` whole ${b.toFixed(2)} (${f(min(...F.base))} to ${f(max(...F.base))}), half the points ${f(F.T.half)}, shapes but no points ${f(F.T.shapes)}, calls only ${f(F.T.calls)}${F.err ? ` (error ${F.err} while playing back)` : ''}`);
      if (F.passes.length) L.push(` without: ${minus(F.passes)}`);
      if (F.kinds.length) L.push(` in the main view: ${minus(F.kinds)}`);
      if (F.gore.length) L.push(` of the fight: ${minus(F.gore)}`);
      const U = F.unit,
        u = v => (v === undefined ? '?' : v < 0.1 ? v.toFixed(4) : v.toFixed(2));
      if (U)
        L.push(
          '',
          'WHAT THINGS COST HERE (ms)',
          ` a call ${u(U.call)} (${k(U.calls)} of a picture, each with one triangle into one point: ${f(F.T.calls)}); a KB sent ${u(U.sent)} (${k(U.kb)} KB of a picture: ${f(F.T.calls - F.T.quiet)}); an ask with nothing before it ${u(U.ask)}; a pass over a target of the drawn size ${u(U.pass)} loaded and stored, ${u(U.passSaid)} cleared first and thrown away after; a first draw ${u(U.first)} (${U.firsts} of them; the dearest: ${U.dear})${F.err2 ? ` (error ${F.err2})` : ''}`,
        );
    }
    if (M.first) L.push('', M.first);
    if (M.err) L.push(`an error in play during "${M.err}" (the fight went on)`);
    if (M.flat) L.push(M.flat);
    if (M.gl.length) L.push(`THE CARD REFUSED SOMETHING (gl.getError after a bout): ${M.gl.join(', ')}`);
    return L;
  },
  // the results go where the address said: to this origin, or to this machine. Nowhere else, whatever the address says
  post(text, progress) {
    let u;
    try {
      u = new URL(this.arg.report, location.href);
    } catch (e) {}
    if (!this.arg.report || !u || !(u.origin === location.origin || /^(127\.0\.0\.1|localhost|\[::1\])$/.test(u.hostname))) return;
    const body = JSON.stringify(progress ? { progress } : { text, data: this.data || null }); // (progress: a word on the way, so that whoever waits knows where it stands)
    fetch(u.href, { method: 'POST', mode: u.origin === location.origin ? 'same-origin' : 'no-cors', headers: { 'content-type': 'text/plain' }, body }).catch(() => 0);
  },
  // ───── the whole of it
  async fight() {
    const el = this.el,
      T = this.t,
      A = this.arg,
      t0 = performance.now(),
      rows = [],
      heats = [],
      M = { region: A.region, sound: '?', secs: 0, skipped: [], first: '', err: '', bouts: 0, gl: [] },
      real = !A.step,
      key = e => e.stopImmediatePropagation(),
      ren = R.render;
    let F = null;
    this.foes = (this.FIGHTS[A.region] || this.FIGHTS.shoal).slice();
    if (A.cast) this.foes = A.cast.split(/[,+ ]+/).filter(Boolean).slice(0, 5); // five of one's own choosing (the common one that falls and comes again is the chorister, if there is one)
    if (A.great) this.foes[max(0, this.foes.findIndex(id => id === 'hermit' || id === 'hollow'))] = A.great; // one of them a great one: a keeper by its name in the Bestiary
    const say = this.say;
    this.say = t => (t && t !== this.word && this.post('', t), say.call(this, t));
    this.whole = 99;
    el.innerHTML = `<h2>${LET('The fight bench')}</h2><p role="status"></p>`;
    this.say('Looking at the screen');
    await this.head('HADAL fight bench');
    this.nth = max(1, round(1000 / this.beat / 60));
    // a descent of its own that is written nowhere
    await Save.ready;
    Save.cups = [];
    Save.slots = [null, null, null];
    this.dice(351);
    App.paused = true;
    App.qmode = App.q;
    App.level(0);
    G.pause = () => this.rest(0);
    Wounds.setLevel('full');
    // every way to draw that the list knows is drawn before the fight, as it is behind the title in play (core/warm.js)
    for (let i = 0; i < 600 && Warm.step(8); i++) await this.rest(0);
    this.sync(); // (a card that is a program has all of that still before it: it is waited for here and not in a picture)
    if (A.dumb) this.dumb();
    UI.start(true, 0, 112);
    await World.regrowing;
    await this.stand(525);
    await App.follow;
    await this.calm();
    if (A.region === 'open') {
      G.slain.ondrel = 1;
      if (!(await G.followCurrent())) throw Error('no way into the open Shoal');
    } else if (A.region !== G.region) {
      this.say('On the way');
      if (!(await G.travel(A.region, { seed: A.seed, quiet: true }))) throw Error('no way to ' + A.region);
      await App.follow;
    }
    await this.calm();
    await this.stand(60);
    this.cast = [];
    if (!A.long) {
      this.say('The creatures come');
      this.cast = this.foes.map(() => null);
      this.turnover(0);
      for (let i = 0; i < 400 && this.cast.includes(0); i++) await this.rest(30);
      await this.calm();
      await this.stand(30);
    }
    // which bouts: all of them, or only the parts asked for (any switch of Perf.off will do), between two of everything
    const want = A.parts ? A.parts.split(/[,+ ]+/).filter(Boolean) : null,
      bouts = !want ? this.BOUTS : [this.BOUTS[0], ...want.map(w => this.BOUTS.find(b => b[0] === w) || (w in Perf.off ? [w, w, w] : null)).filter(Boolean), this.BOUTS[0]];
    M.bouts = bouts.length;
    this.whole = 2 * bouts.length + (real ? 40 : 4);
    try {
      if (real) {
        // the fight is seen as in play: a word above it, a way out, and no touch reaches the game
        el.removeAttribute('id');
        el.className = '';
        el.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;z-index:30;pointer-events:auto';
        const box = 'position:absolute;top:max(8px,env(safe-area-inset-top));margin:0;padding:.3rem .8rem;font:inherit;font-size:.8rem;white-space:nowrap;color:#d8e6e2;background:rgba(3,9,11,.6);border-radius:8px';
        el.innerHTML = `<p role="status" style="${box};left:50%;transform:translateX(-50%)"></p><button style="${box};right:max(12px,env(safe-area-inset-right));border:1px solid #3d5a5e">Stop</button>`;
        el.querySelector('button').addEventListener('click', () => (this.halt = 'stopped by hand'));
      }
      addEventListener('keydown', key, true);
      const ch = new MessageChannel();
      ch.port1.onmessage = () => {
        const S = this.cur;
        if (S && this.pend) {
          const w = performance.now() - this.pend;
          S.page += w;
          S.pn++;
          if (w > S.held) S.held = w;
        }
        this.pend = 0;
      };
      this.port = ch.port2;
      R.render = function (f) {
        const t = performance.now();
        ren.call(this, f);
        Probe.drawn += performance.now() - t;
      };
      this.hands(false, true, !!A.flare);
      Perf.listen(1);
      // the place is looked at first: what it sends to the card when it is first drawn is not the fight's
      this.say('The place');
      await this.go(1.5);
      // the first blows: what is first drawn now is stutter in play
      this.say('The first blows');
      this.fighting = true;
      if (A.long) {
        M.sound = Snd.ctx ? (Snd.muted ? 'muted' : Snd.ctx.state) : 'none';
        this.longRows = await this.long(A.long, M);
      }
      for (let i = 0; i < 3 && !A.long; i++) {
        await this.go(real ? 3 : 4);
        this.turnover(i + 1);
      }
      const was = Object.values(this.later),
        sum = l => l.reduce((q, e) => q + e[0], 0).toFixed(0);
      M.first = `first use before the fight: in play ${was.reduce((q, e) => q + e[1], 0)} ways to draw${this.dumbed ? '' : ', ' + sum(was) + ' ms'}; behind the loading page ${Object.values(this.first).reduce((q, e) => q + e[1], 0)}, and ${this.warmed[1]} warmed${this.dumbed ? '' : ' in ' + this.warmed[0].toFixed(0) + ' ms'}`;
      M.sound = Snd.ctx ? (Snd.muted ? 'muted' : Snd.ctx.state) : 'none';
      heats.push(this.heat());
      for (let i = 0; i < bouts.length && !this.halt && !A.long; i++) {
        const [k, name, off, how] = bouts[i];
        this.say(k === 'all' ? 'Everything on' : (this.WITH.test(k) ? 'With ' : 'Without ') + name);
        if (how && this[how](true) === false) {
          M.skipped.push(name);
          continue;
        }
        Perf.only(off || '');
        this.partOff = k !== 'all';
        this.turnover(i + 4);
        await this.go(0.4);
        if (window.gc) gc();
        const o = { key: k, name, a: await this.go(A.secs, 0, true), b: null, c: null };
        this.done++;
        if (real && !this.dumbed) o.b = await this.go(A.secs, 1);
        o.c = await this.go(0.6, 2);
        this.done++;
        Perf.only('');
        if (how) this[how](false);
        this.partOff = false;
        if (this.halt) break;
        rows.push(this.row(o));
        if (App.err && !M.err) M.err = name;
        if (!this.dumbed) {
          const e = gl.getError(); // (asked between bouts: what the card refused in this one)
          if (e) M.gl.push(`0x${e.toString(16)} ${name}`);
        }
        if (k === 'all' && i) {
          heats.push(this.heat());
          if (!F && !this.flatTried && real && !this.dumbed)
            try {
              F = await this.flat();
            } catch (e) {
              M.flat = `the card alone: stopped (${e.message || e})`; // (the fight goes on without it)
              F = null;
              this.flatTried = true;
            }
        }
      }
    } catch (e) {
      this.halt = `stopped: ${e.message || e}`;
      console.error(e.stack || e);
    } finally {
      this.fighting = false;
      removeEventListener('keydown', key, true);
      R.render = ren;
      Perf.listen(0);
      Perf.only('');
      this.cur = null;
      try {
        if (Snd.ctx && !Snd.offline) Snd.ctx.suspend().catch(() => 0);
      } catch (e) {}
      el.id = 'phone';
      el.className = 'lay';
      el.style.cssText = '';
    }
    M.secs = (performance.now() - t0) / 1000;
    const head = this.line.slice();
    this.line.push(...(A.long ? this.longPage(this.longRows || [], M) : this.page(rows, heats, F, M)), '', `start: programs ${((T.made - T.gl) / 1000).toFixed(1)} s, files and models by ${((T.here - T.page) / 1000).toFixed(1)} s, the sea stood at ${((T.title - T.page) / 1000).toFixed(1)} s`);
    // how fast this machine is: what the little sum of tests/budget.mjs would take here (900 rounds; the usual machine needs 7.5 ms), from the long one of `heat`
    const pace = heats.length ? (min(...heats.map(h => h[0])) * 900) / this.sumN : 0;
    if (pace) this.line.push(`this machine: ${(pace / 7.5).toFixed(2)} times the usual one's time for the same sum`);
    this.data = { v: 1, pace, long: A.long ? this.longRows || [] : undefined, head, region: A.region, seed: A.seed, secs: A.secs, step: A.step, dumb: A.dumb, ua: navigator.userAgent, level: LEVEL[App.q], drawn: R.main ? [R.main.w, R.main.h] : null, halt: this.halt || '', rows, parts: M.parts || [], firsts: this.T.firsts.filter(x => !x[4]), firstsOff: this.T.firsts.filter(x => x[4]), asks: (this.C && this.C.who) || {}, slow: this.slow, slowN: this.slowN || 0, heats, flat: F && { whole: F.whole, base: F.base, T: F.T, unit: F.unit }, gl: M.gl, skipped: M.skipped, sound: M.sound, torn: Perf.torn };
  },
});
if (Probe.bench) {
  Probe.post('', 'the page is read');
  addEventListener('error', e => Probe.post('', 'error: ' + String(e.message || e).slice(0, 200)));
  if (Probe.arg.tier >= 0) window.FORCE_Q = Probe.arg.tier;
  if (Probe.arg.px) for (const q of QUALITY) q.px = Probe.arg.px;
}

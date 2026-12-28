// ───────────────────────── the book: the handbook, people, keepers, creatures, places, last pages, things read ─────────────────────────
// The handbook is plain advice (story/text_handbook.js). After it the words are Wick's (Story.book()). The pictures are yours: the first time your light falls on a thing it is drawn exactly as it stood,
// and that is the plate it keeps for ever.
UI.Bk = {};
Save.part('ui', {
  order: 50,
  save: () => ({ drawn: UI.Bk.drawn, plates: UI.Bk.plates, met: UI.Bk.met, read: UI.Bk.read, basket: UI.Bk.basket, far: Chart.far ? round(Chart.far) : 0 }),
  load(o) {
    UI.Bk = { drawn: o.drawn || {}, plates: o.plates || {}, met: o.met || {}, read: o.read || {}, basket: o.basket || null };
    Chart.far = o.far || 0;
    Chart.last = null;
  },
  fresh() {
    UI.Bk = { drawn: {}, plates: {}, met: {}, read: {}, basket: null };
    Chart.far = 0;
    Chart.last = null;
  },
});

const Plates = {
  cut: {}, // engraved ones, ready to show
  W: 240,
  H: 320,
  // whose face belongs to which page
  OF: { ondrel: 'abbess', gleaner: 'gleaner' },
  id: (sec, e) => (sec === 'places' ? 'at.' + e.id : Plates.OF[e.id] || e.id),
  has: id => !!(UI.Bk.plates && UI.Bk.plates[id]),
  // a canvas of ink for a page, made once
  async show(id, w, h, oval) {
    const k = [id, w, h, oval ? 1 : 0].join(),
      src = UI.Bk.plates && UI.Bk.plates[id];
    if (!src) return null;
    if (this.cut[k] && this.cut[k].src === src) return this.cut[k].c;
    const i = new Image();
    i.src = src;
    await i.decode();
    const c = Engrave.cut(i, w, h, { oval });
    this.cut[k] = { src, c };
    return c;
  },
  // ───── taking one. The thing is photographed twice, with itself and without, so that what stands behind it can be let go pale. That is two whole pictures more, and
  // on a phone a stumble that everybody would feel, so it is never done in a fight: those he has met are photographed when the screen is dark, when he stands about
  // and nothing goes on, or while a keeper has a scene to itself
  t: 0,
  still: 0,
  job: null,
  fit: f => !f.dead && !f.dormant && !f.gone && !f.far && !/sleep|emerge|idle|down|turn|rise|slung|hauled|spit/.test(f.state || ''),
  watch(dt) {
    if (this.job) return this.step();
    if (G.mode !== 'play' || Save.live < 0) return;
    const p = G.player,
      dark = UI.dark(),
      scene = !!G.cine && G.cine.t > 1.5 && !Layer.top;
    this.still = G.combat || G.cut || Layer.top || p.dead || p.state !== 'move' || p.sp > 0.15 ? 0 : this.still + dt;
    if ((this.t -= dt) > 0 && !dark) return;
    this.t = 0.4;
    const P = UI.Bk.plates || (UI.Bk.plates = {}),
      met = UI.Bk.met || (UI.Bk.met = {});
    let best = null;
    for (const f of G.foes) {
      const id = f.kindName;
      if (!id || P[id] || !this.fit(f)) continue;
      const d = dist2(f.pos, p.pos);
      // seen from near by for a moment
      if (!met[id] && d < (f.tall ? 16 : 9) && (f._pl = (f._pl || 0) + 0.4) > 0.9) met[id] = 1;
      const star = scene && f.keeper;
      if (!(met[id] || star) || (f._no || 0) > G.time) continue;
      if ((dark || this.still > 1.4 || star) && (!best || d < dist2(best.pos, p.pos)) && d > (dark ? 0 : 2)) best = f;
    }
    if (best) return void (this.job = { id: best.kindName, f: best, n: 0 });
    const r = 'at.' + G.region;
    if (G.region && !P[r] && this.still > 9) this.job = { id: r, n: 0 };
  },
  view(f) {
    const k = f.tall === undefined ? (f.r > 0.8 ? 0.4 : 0) : f.tall,
      c = f.core(),
      h = max(lerp(0.95, 2.9, k), c[1] - f.pos[1] - 0.3), // what hangs in the air is looked for higher up
      a = f.yaw + 0.42,
      D = lerp(3.2, 9.4, k);
    return { pos: [c[0] + sin(a) * D, max(World.height(c[0], c[2]), 0) + h * 0.86, c[2] + cos(a) * D], look: [c[0], f.pos[1] + h, c[2]], fov: 0.66 };
  },
  // one extra picture in this frame, another in the next, and it is done
  step() {
    const j = this.job,
      keep = [R.cam, R.noTaa, R.dof, R.rad, R.ab];
    try {
      const v = j.f && this.view(j.f),
        acts = j.f ? [...(j.f.acts || []), j.f.act].filter(Boolean) : [];
      if (v) {
        const fov = 2 * Math.atan((Math.tan(v.fov / 2) * App.cv.height) / this.part()[3]);
        // an eye of its own. The game's picture of this frame is still to come: it must not be taken from here, nor find anything of this one in what it gathers
        R.cam = null;
        R.setCamera(v.pos, v.look, [0, 1, 0], fov, Stage.w / Stage.h);
        R.noTaa = 1;
        R.dof = [1e3, 1, 0, 1];
        R.rad = [0.5, 0.5, 0];
        R.ab = 0;
      }
      const hid = acts.map(a => a.hide);
      if (j.n) acts.forEach(a => (a.hide = true));
      R.render(v ? v.look : G.player.pos);
      const c = this.grab();
      if (j.n) acts.forEach((a, i) => (a.hide = hid[i]));
      if (!j.f) {
        UI.Bk.plates[j.id] = c.toDataURL('image/jpeg', 0.6);
        this.job = null;
      } else if (!j.n) {
        j.a = c;
        j.n = 1;
      } else {
        const out = this.lift(j.a, c);
        if (out) UI.Bk.plates[j.id] = out.toDataURL('image/jpeg', 0.6);
        else j.f._no = G.time + 6; // something stood in the way: try again later
        this.job = null;
      }
    } catch (e) {
      console.error('[plate]', e.stack || e);
      this.job = null;
      this.t = 1e9;
    } finally {
      [R.cam, R.noTaa, R.dof, R.rad, R.ab] = keep;
      R._rf = 0; // what the water mirrored was seen from there as well
    }
  },
  // the part of the screen that has the shape of a plate: all of its height on a wide screen, all of its width on a tall one
  part() {
    const s = App.cv,
      w = min(s.width, (s.height * this.W) / this.H),
      h = (w * this.H) / this.W;
    return [(s.width - w) / 2, (s.height - h) / 2, w, h];
  },
  grab() {
    const c = document.createElement('canvas');
    c.width = this.W;
    c.height = this.H;
    c.getContext('2d', { willReadFrequently: true }).drawImage(App.cv, ...this.part(), 0, 0, this.W, this.H);
    return c;
  },
  lift(a, b) {
    const w = this.W,
      h = this.H,
      ga = a.getContext('2d', { willReadFrequently: true }),
      A = ga.getImageData(0, 0, w, h),
      B = b.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data,
      m = new Float32Array(w * h);
    let n = 0;
    for (let i = 0; i < m.length; i++) {
      const d = abs(A.data[i * 4] - B[i * 4]) + abs(A.data[i * 4 + 1] - B[i * 4 + 1]) + abs(A.data[i * 4 + 2] - B[i * 4 + 2]);
      m[i] = d > 16 ? 1 : 0;
      n += m[i];
    }
    if (n < m.length * 0.035) return null;
    const q = Engrave.blur(m, w, h, 3);
    // it keeps its light and dark; the world behind it is only suggested
    let lo = 255,
      hi = 0;
    for (let i = 0; i < m.length; i++)
      if (q[i] > 0.7) {
        const v = A.data[i * 4 + 1];
        lo = min(lo, v);
        hi = max(hi, v);
      }
    for (let i = 0; i < m.length; i++) {
      const k = smooth(0.3, 0.72, q[i]),
        v = A.data[i * 4] * 0.36 + A.data[i * 4 + 1] * 0.5 + A.data[i * 4 + 2] * 0.14,
        s = clamp(((v - lo) / max(24, hi - lo)) * 235 + 8, 0, 255),
        o = lerp(178 + v * 0.42, s, k);
      A.data[i * 4] = A.data[i * 4 + 1] = A.data[i * 4 + 2] = o;
    }
    ga.putImageData(A, 0, 0);
    return a;
  },
};

Object.assign(UI, {
  SECTIONS: [
    ['craft', 'Handbook', 'hand', ''],
    ['people', 'People', 'talk', 'Wick keeps a page for each person you meet.'],
    ['keepers', 'Keepers', 'bell', 'Once you have met a keeper, Wick writes down who it is and how to fight it.'],
    ['creatures', 'Creatures', 'lock', 'Wick adds a page for each kind of creature that you meet, and how to fight it.'],
    ['places', 'Places', 'chart', 'Each new region gets a page of its own.'],
    ['last', 'Last pages', 'last', 'Fourteen divers went down before you. Every Hollow was one of them. When you defeat one, you find the last page of a notebook.'],
    ['found', 'Finds', 'book', 'Signs, letters and other clues appear here as you read them.'],
  ],
  // region -> whose portrait goes on its chart
  KEEPER: {
    shoal: ['abbess', 'Ondrel'],
    parish: ['ebb', 'Saint Ebb'],
    kelp: ['sisters', 'Vael and Vesper'],
    vents: ['tamsin', 'Tamsin'],
    ossuary: ['marrow', 'The Deacon'],
  },
  book(sec, id) {
    if (Layer.top && Layer.top.el.classList.contains('booked')) return;
    const quiet = !App.paused;
    if (quiet) {
      App.paused = true;
      Input.let();
    }
    const B = (typeof Story !== 'undefined' && Story.book && Story.book()) || {},
      read = this.Bk.read || (this.Bk.read = {}),
      T = this.SECTIONS.map(s => [...s, B[s[0]] || []]),
      e = document.createElement('section');
    let S = T.find(t => t[0] === (sec || this.bookAt)) || T.find(t => t[4].length) || T[0],
      at = null;
    e.className = 'scr booked';
    e.setAttribute('role', 'dialog');
    e.setAttribute('aria-label', 'The book');
    e.style.setProperty('--paper', Stuff.css('paper'));
    e.innerHTML = `<div class="leaves"><div class="leaf list"></div><div class="leaf page" tabindex="-1"></div></div><footer><button class="back">${ico('back')}<span>Back</span></button><nav class="tabs across">${T.map(t => `<button data-s="${t[0]}" aria-label="${t[1]}">${ico(t[2])}<span>${t[1]}</span></button>`).join('')}</nav></footer>`;
    const list = e.querySelector('.list'),
      page = e.querySelector('.page'),
      spread = () => Stage.w >= Stage.h && Stage.h >= 520, // the contents and a page side by side, as in the stylesheet
      shut = () => {
        // where a page covers the contents, Back first turns back to them
        if (e.classList.contains('open') && !spread()) {
          e.classList.remove('open');
          at = null;
          Snd.play('page', { v: 0.5 });
          const f = list.querySelector('button');
          if (f && Input.dev !== 'touch') f.focus();
          return;
        }
        Layer.close(e);
        if (quiet) {
          App.paused = false;
          App.last = performance.now();
        }
      };
    const paper = async (box, id, oval) => {
      const w = round(box.clientWidth * min(devicePixelRatio || 1, 2)),
        c = await Plates.show(id, w, round((w * 4) / 3), oval);
      if (c && box.isConnected) {
        const n = document.createElement('canvas');
        n.width = c.width;
        n.height = c.height;
        n.getContext('2d').drawImage(c, 0, 0);
        box.appendChild(n);
        requestAnimationFrame(() => n.classList.add('in'));
      }
    };
    // on a phone the tabs are wider than the screen: bring the one in use to the middle
    const reach = () => {
      const row = e.querySelector('.tabs'),
        b = row.querySelector('[aria-current=true]');
      if (b) row.scrollLeft = b.offsetLeft - row.offsetLeft - (row.clientWidth - b.offsetWidth) / 2;
    };
    const contents = () => {
      const [k, name, , none, L] = S;
      list.innerHTML = `<h2>${LET(name)}</h2>${
        L.length
          ? `<ul class="${k}">${L.map((q, i) => `${q.group && q.group !== L[i - 1]?.group ? `<li class="head">${esc(q.group)}</li>` : ''}<li><button data-i="${i}" class="${read[k + q.id] === q.text.length ? '' : 'new'}"><span>${esc(q.name || q.title || '')}</span></button></li>`).join('')}</ul>`
          : `<p class="none">${none}</p>`
      }${k === 'last' && L.length < 14 ? `<p class="none">${L.length ? `${L.length} of 14` : ''}</p>` : ''}`;
      e.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.s === k));
      reach();
      this.bookAt = k;
    };
    const turn = (i, dir = 1) => {
      const [k, , , , L] = S,
        q = L[i];
      if (!q) return;
      at = i;
      read[k + q.id] = q.text.length;
      const pid = Plates.id(k, q),
        plate = /people|keepers|creatures|places/.test(k) && Plates.has(pid),
        slip = k === 'last' || k === 'found',
        paras = String(q.text)
          .split('\n')
          .map(t => `<p>${k === 'craft' ? this.inHand(esc(t)) : esc(t)}</p>`)
          .join('');
      page.className = `leaf page ${k}`;
      page.innerHTML = `<div class="turned ${dir < 0 ? 'left' : ''} ${plate ? 'pic' : ''}"><h3>${LET((q.name || '').replace(/’/g, "'"))}</h3>${plate ? `<figure><div class="plate"></div><figcaption>${k === 'places' ? 'A moment of still water.' : 'Drawn by lantern light.'}</figcaption></figure>` : ''}<div class="hand ${slip ? 'slip' : ''}">${k === 'found' && q.kind ? `<small>${esc(this.whereIs(q.where))}</small>` : ''}${paras}${q.hands ? this.hands() : ''}</div></div><div class="turns"><button class="prev" ${i ? '' : 'disabled'} aria-label="Previous page">${ico('back')}</button><span>${i + 1} of ${L.length}</span><button class="nxt" ${i < L.length - 1 ? '' : 'disabled'} aria-label="Next page">${ico('back')}</button></div>`;
      page.scrollTop = 0;
      if (plate) paper(page.querySelector('.plate'), pid);
      list.querySelectorAll('button').forEach((b, n) => {
        b.classList.toggle('at', n === i);
        if (n === i) b.classList.remove('new');
      });
      e.classList.add('open');
      Snd.play('page', { v: 0.6 });
    };
    e.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.s) {
        S = T.find(t => t[0] === b.dataset.s);
        at = null;
        e.classList.remove('open');
        page.innerHTML = '';
        this.tick();
        contents();
        if (spread() && S[4].length) turn(0);
      } else if (b.dataset.i !== undefined) turn(+b.dataset.i);
      else if (b.classList.contains('prev')) turn(at - 1, -1);
      else if (b.classList.contains('nxt')) turn(at + 1, 1);
      else if (b.classList.contains('back')) {
        this.tick('back');
        shut();
      }
    });
    // a finger turns the page
    let x0 = null;
    page.addEventListener('pointerdown', ev => (x0 = Stage.pt(ev)));
    page.addEventListener('pointerup', ev => {
      if (!x0 || at === null) return;
      const p = Stage.pt(ev),
        dx = p[0] - x0[0];
      if (abs(dx) > 60 && abs(dx) > abs(p[1] - x0[1]) * 1.6) turn(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      x0 = null;
    });
    contents();
    Layer.open(e, { back: shut, focus: '.list button' });
    reach();
    Snd.play('page', { v: 0.7 });
    const want = id ? S[4].findIndex(q => q.id === id) : -1;
    if (want >= 0) turn(want);
    else if (spread() && S[4].length) turn(0);
  },
  whereIs: r => (r && Regions.defs[r] ? Regions.defs[r].name || '' : ''),
  // {roll} and the like in the handbook: the button, or what the hands do, on whatever is being held
  inHand(html) {
    const at = Input.dev === 'pad' ? 0 : Input.touch ? 1 : 2,
      cap = t => `<kbd>${esc(t)}</kbd>`,
      key = a => cap(Opt.cap(Opt.code[a])),
      pad = b => cap(this.pad(b)),
      flip = Opt.get('run') === 'tap',
      left = Opt.get('hand') === 'left',
      say = {
        walk: ['the left stick', `your ${left ? 'right' : 'left'} thumb`, ['fore', 'left', 'back', 'right'].map(key).join('')],
        look: ['the right stick', `your ${left ? 'left' : 'right'} thumb`, 'the mouse'],
        run: [`Hold ${pad('B')}`, flip ? 'Flick your thumb to the edge twice' : 'Slide your thumb to the edge of its circle', (flip ? 'Press ' : 'Hold ') + key('run')],
        use: [`Press ${pad('A')}`, 'Tap it', `Press ${key('use')}`],
        chart: [`with ${pad('View')}`, 'with the button at the top of the screen', `with ${key('chart')}`],
        book: ['from the pause menu', 'from the pause menu', `with ${key('book')}`],
      };
    const PADS = { atk: 'RB', heavy: 'RT', roll: 'B', flare: 'LB', cast: 'LT', heal: 'X', lock: 'R3' },
      MOUSE = { atk: 'Left click', heavy: 'Right click' };
    for (const a in PADS) say[a] = [pad(PADS[a]), `<span class="ico" role="img" aria-label="${this.NAME[a]}">${ico(a)}</span>`, MOUSE[a] ? cap(MOUSE[a]) : key(a)];
    say.charge = say.heavy.map(b => (Opt.get('charge') === 'tap' ? `Press ${b} to charge, and again to strike` : `Hold ${b} to charge, and let go to strike`));
    return html.replace(/\{(\w+)\}/g, (all, k) => (say[k] ? say[k][at] : all));
  },
});

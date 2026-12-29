// ───────────────────────── scenes: what the player only watches, told in a small language ─────────────────────────
// A scene is one generator, written the way one would tell it:
//   Scenes.add('ebb.end', function* (s, o) {
//     s.eye(o.foe, { size: 'whole', from: 25, over: 1 });    a picture: of whom, how much of him, from where, and one second to get there
//     yield 1.2;                                              a silence
//     yield s.say('ebb.die.1', o.foe);                        a line, for as long as it takes
//     yield s.hero.go([3, 0, 5]);                             he walks there
//   });
//   await Scenes.play('ebb.end', { foe })                     true when it was told to its end
// yield  a number: so many seconds. A function: until it says yes, or ten seconds have gone. 'word': until Story.cue('word'). A promise: until it is kept. Nothing: a frame
// s.also(function* (s) {…}) goes on beside the rest. s.at(2, fn) does one thing two seconds from now.
// Skipping plays what is left in one breath: nobody speaks, nobody walks, whoever was to walk somewhere stands there, and every flag is set. So a scene never says what
// has to be true afterwards in two places. It stops being skipped where the player is asked something ('word' or a promise). `s.fast` tells whether that is going on.
//
// Pictures are asked for by what is to be seen, and fit any screen: s.eye(whom, {…})
//   whom   'hero', a creature, a place [x, y, z], anything with { p, h, w, yaw } or a function that says one of these. [a, b]: both of them, whole
//   size   how much of him there is to see: 'face' 'bust' 'half' 'whole' 'wide' 'far', or so many times his height
//   from   how far round him the eye stands, in degrees: 0 before his face, 90 past his left hand, 180 behind him. For two: 0 behind the first, looking at the other, 90 square to both
//   way    instead of from: the heading in which the eye looks, in radians     up   how many degrees it looks down on him (below 0: up at him)
//   past   somebody over whose shoulder it looks                                 at   where in the picture he stands: [-1 … 1 to the right, -1 … 1 upwards]
//   over   seconds from the last picture to this one; 0 is a cut                 secs, in, round, rise   what it does meanwhile: nearer by that share, round him, upwards
//   fov, soft   the lens, and how much of the rest is out of focus               tall   whatever is to be otherwise on a phone held upright
//   aim    what it looks at: 0 his feet … 1 his crown                            keep   never mind what stands in the way
// or s.eye({ p, l, f }) for one that has to be exactly so (points, or functions of the seconds it has been up). c: what it is about; plants before it lie down.
const SEEN = { face: 0.3, bust: 0.52, half: 0.8, whole: 1.3, wide: 3, far: 8 };
// the part of the picture that no bar, caption or thumb covers: its middle and half its height, sideways and upright
const FREE = [[0.12, 0.66], [0.13, 0.68]];
class Shot {
  constructor(o, was, still) {
    this.t = 0;
    this.tall = Stage.w < Stage.h;
    this.o = o = this.tall && o.tall ? { ...o, ...o.tall } : o;
    this.was = o.over && was ? was : null;
    this.still = still;
    if (o.of) this.plan();
  }
  // which way to look, and from how near: the way it was asked for, or the nearest to it that has room
  plan() {
    const o = this.o, two = o.of.length === 2 && typeof o.of[0] !== 'number' && Array.isArray(o.of), B = two ? null : Scenes.body(o.of);
    this.two = two;
    this.high = B && B.h;
    this.yaw0 = o.way !== undefined ? o.way : two ? yawOf(Scenes.body(o.of[0]).p, Scenes.body(o.of[1]).p) : o.past ? yawOf(Scenes.body(o.past).p, B.p) : B.yaw + PI;
    this.aim = null;
    const from = o.from === undefined ? (o.way !== undefined || o.past ? 0 : two ? 78 : 30) : o.from, up = o.up === undefined ? 4 : o.up;
    let best = null, least = 1e9;
    const tries = o.keep || o.past ? [[from, up]] : [];
    if (!tries.length) for (const u of [up, up + 9, up + 20]) for (const f of [0, 14, -14, 30, -30, 52, -52]) for (const s of from ? [1, -1] : [1]) tries.push([s * (from + f), u, abs(f) * 0.012 + (u - up) * 0.02 + (s < 0 ? 0.12 : 0)]);
    for (const [f, u, dear = 0] of tries) {
      if (dear >= least) continue;
      this.from = f * D2R;
      this.up = u * D2R;
      this.k = 1;
      const q = this.see(0, 1), free = o.keep || this.still ? 1 : this.free(q);
      const cost = dear + (free < 0.97 ? 0.5 + 2.4 * (1 - free) : 0);
      if (cost < least) (least = cost), (best = [this.from, this.up, free]);
      if (!dear && free >= 0.97) break;
    }
    [this.from, this.up, this.k] = best;
    this.k = max(0.35, this.k);
    this.aim = null;
  }
  // how much of the way from what it looks at to the eye is free
  free(q) {
    const d = vdist(q.c, q.p) || 1, x = (q.p[0] - q.c[0]) / d, z = (q.p[2] - q.c[2]) / d, y = (q.p[1] - q.c[1]) / d, own = [].concat(this.two ? this.o.of : [this.o.of]);
    let k = min(G.room(q.c, x, z, d, y), G.bank(q.c, x, z, d, y)) / d;
    if (World.walk(q.p[0], q.p[2]) > 1.2) k = min(k, 0.8); // out where nobody can go stand things that nobody is kept out of
    // nor is anybody else to stand before the eye, and it is not to be inside the one it looks at
    for (const f of [G.player, ...G.foes]) {
      if (f.gone || f.far || f.dormant || !f.caps || dist2(f.pos, q.c) > d + 9) continue;
      const his = own.includes(f) || (f === G.player && own.includes('hero')) || f === this.o.with;
      for (const c of f.caps()) {
        const r = c[2] + 0.3;
        if (his) {
          if (this.nigh(q.p, c[0], c[1]) < r) k = min(k, 0.5);
        } else for (let u = 0.25; u <= 1; u += 0.125) if (this.nigh(vlerp(q.c, q.p, u), c[0], c[1]) < r) k = min(k, max(0.2, u - 0.15));
      }
    }
    return k;
  }
  // how far p is from the line a b
  nigh(p, a, b) {
    const ab = vsub(b, a), t = sat(vdot(vsub(p, a), ab) / (vdot(ab, ab) || 1));
    return vdist(p, vmad(a, ab, t));
  }
  // the picture itself: p the eye, l what it looks at, f the lens, c the middle of what it is about
  see(t, raw) {
    const o = this.o;
    if (!o.of) return { p: typeof o.p === 'function' ? o.p(t, this) : o.p, l: typeof o.l === 'function' ? o.l(t, this) : o.l, f: typeof o.f === 'function' ? o.f(t) : o.f || 0.7, dof: o.soft || 0, dd: o.dd, pk: o.pk || 1, c: typeof o.c === 'function' ? o.c(t) : o.c };
    const asp = Stage.w / Stage.h, u = 1 - exp((-1.5 * t) / (o.secs || 6)), fov = o.fov || (this.tall ? 0.84 : 0.62), tv = Math.tan(fov / 2), tx = tv * asp, [mid, half] = FREE[this.tall ? 1 : 0],
      at = o.at || [0, 0], ax = at[0] * (this.tall ? 0.35 : 1), ay = mid + at[1] * half;
    // which way it looks: along yaw, down by pitch
    const yaw = this.yaw0 + this.from + (o.round || 0) * D2R * u, pitch = this.up, cu = cos(pitch), F = [sin(yaw) * cu, -sin(pitch), cos(yaw) * cu], R_ = [-cos(yaw), 0, sin(yaw)], U = [sin(yaw) * sin(pitch), cu, cos(yaw) * sin(pitch)];
    let c, d;
    if (this.two) {
      // both of them, whole: as near as that allows
      const P = [];
      for (const q of o.of) {
        const B = Scenes.body(q);
        for (const y of [0, B.h]) for (const s of [-1, 1]) P.push([B.p[0] + R_[0] * s * B.w * 0.5, B.p[1] + y, B.p[2] + R_[2] * s * B.w * 0.5]);
      }
      c = [0, 1, 2].map(i => P.reduce((s, p) => s + p[i], 0) / P.length);
      d = vdist(P[0], P[5]) * 1.5 + 2;
      const wide = (o.fill || 0.8), high = half * (o.fill || 0.8) * 1.15;
      for (let k = 0; k < 7; k++) {
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
        for (const p of P) {
          const r = vsub(p, c), z = max(0.3, d + vdot(r, F)), x = vdot(r, R_) / (z * tx), y = vdot(r, U) / (z * tv);
          x0 = min(x0, x), x1 = max(x1, x), y0 = min(y0, y), y1 = max(y1, y);
        }
        c = vmad(vmad(c, R_, ((x0 + x1) / 2 - ax) * d * tx), U, ((y0 + y1) / 2 - ay) * d * tv);
        d *= lerp(1, max((x1 - x0) / 2 / wide, (y1 - y0) / 2 / high), 0.8);
      }
      if (raw && this.aim) c = this.aim = vlerp(this.aim, c, 1 - exp(-3 * raw)), (this.d = damp(this.d, d, 3, raw));
      else (this.aim = c), (this.d = d);
      d = this.d * this.k * (1 - (o.in || 0) * u);
      const p = vmad(c, F, -d);
      p[1] += (o.rise || 0) * u;
      return { p, l: vmad(p, F, 4), f: fov, dof: o.soft || 0, dd: d, pk: 1, c };
    }
    const B = Scenes.body(o.of), much = SEEN[o.size] || o.size || 1.3, close = much < 1, high = much * this.high;
    let lens = fov;
    // near, his head stays under the upper rim; farther off, all of him has his place
    const h = o.aim !== undefined ? B.h * o.aim : close ? B.h - high * 0.46 : B.h * 0.5;
    c = [B.p[0], B.p[1] + h, B.p[2]];
    if (close && B.head) (c[0] = B.head[0]), (c[2] = B.head[2]);
    if (raw && this.aim) c = this.aim = vlerp(this.aim, c, 1 - exp(-(o.follow || 5) * raw));
    else this.aim = c;
    d = max(high / (2 * tv * half), min(B.w * 1.25, high * 1.1) / (2 * tx * 0.9));
    let p, l;
    if (o.past) {
      // over somebody's shoulder: as far behind him as shows it, and the lens does the rest
      const A = Scenes.body(o.past), side = o.side || 1, b = o.back || (this.tall ? 2.5 : 1.75) * max(1, A.h / 1.9);
      p = [A.p[0] - F[0] * b - R_[0] * -side * A.w * (this.tall ? 0.42 : 0.72), A.p[1] + A.h * (o.level || 0.92), A.p[2] - F[2] * b - R_[2] * -side * A.w * (this.tall ? 0.42 : 0.72)];
      const far = vdist(p, c);
      lens = clamp(2 * Math.atan(tv * (d / far)), 0.3, this.tall ? 1.1 : 0.95);
      l = vmad(c, vnorm([cos(yaw), 0, -sin(yaw)]), far * (side * (this.tall ? 0.1 : 0.26)) * Math.tan(lens / 2) * asp);
      l[1] -= far * Math.tan(lens / 2) * ay;
      p = vmad(p, vnorm(vsub(l, p)), (o.in || 0) * u * b * 0.6);
      return { p, l, f: lens, dof: o.soft === undefined ? 0.25 : o.soft, dd: far, pk: 1, c };
    }
    d *= 1 - (o.in || 0) * u;
    // no room: nearer, with a wider lens
    if (this.k < 1) (lens = min(1.25, 2 * Math.atan(tv / this.k))), (d *= max(this.k, tv / Math.tan(lens / 2)));
    p = vmad(c, F, -d);
    p[1] += (o.rise || 0) * u;
    // he stands where he belongs in the picture: the eye turns that much away from him
    const tl = Math.tan(lens / 2), y = yaw + Math.atan(ax * tl * asp), q = -Math.asin(clamp((c[1] - p[1]) / max(0.2, vdist(c, p)), -1, 1)) + Math.atan(ay * tl);
    l = [p[0] + sin(y) * cos(q) * 4, p[1] - sin(q) * 4, p[2] + cos(y) * cos(q) * 4];
    return { p, l, f: lens, dof: o.soft === undefined ? (close ? 0.55 : 0) : o.soft, dd: d, pk: 1, c };
  }
  // what is on the screen now, on its way from the last picture if it was given time for that
  now(raw) {
    this.t += raw;
    const q = this.see(this.t, raw), a = this.was, o = this.o;
    // nothing in a scene is as still as a post
    const s = this.t * 0.55, k = (o.sway === undefined ? 0.006 : o.sway) * G.calm * vdist(q.p, q.l);
    q.l = [q.l[0] + n1(s + 3) * k, q.l[1] + n1(s + 41) * k * 0.7, q.l[2] + n1(s + 77) * k];
    if (!a || this.t >= o.over) return this.clear(q);
    const w = smooth(0, 1, this.t / o.over), e = w * w * (3 - 2 * w) * 0.5 + w * 0.5;
    q.p = a.c && q.c && o.arc !== 0 && dist2(a.c, q.c) < 1.5 ? this.arc(a.p, q.p, e, q.c) : vlerp(a.p, q.p, e);
    q.l = vlerp(vmad(a.p, vnorm(vsub(a.l, a.p)), 4), q.l, e);
    q.f = lerp(a.f, q.f, e);
    q.dof = lerp(a.dof || 0, q.dof, e);
    return this.clear(q);
  }
  // round what both pictures are about, not through it
  arc(a, b, w, c) {
    const x = a[0] - c[0], z = a[2] - c[2], X = b[0] - c[0], Z = b[2] - c[2], y = atan2(x, z), r = lerp(hypot(x, z), hypot(X, Z), w), o = y + wrapA(atan2(X, Z) - y) * w;
    return [c[0] + sin(o) * r, lerp(a[1], b[1], w), c[2] + cos(o) * r];
  }
  // never into the ground
  clear(q) {
    if (this.o.keep !== 2) q.p[1] = max(q.p[1], World.height(q.p[0], q.p[2], q.p[1] + 0.6) + 0.16);
    return q;
  }
}
// one scene that is being told
class Telling {
  constructor(def, o) {
    this.def = def;
    this.o = o;
    this.region = G.region;
    this.t = 0;
    this.fast = false;
    this.held = false; // he only watches
    this.shot = null;
    this.last = null; // the last picture
    this.cues = new Set();
    this.lamps = [];
    this.props = [];
    this.stills = [];
    this.tracks = [];
    this.kept = [];
    this.hero = new Actor(this);
    this.done = new Promise(r => (this.end_ = r));
  }
  // ───── words and time
  // a line, or the first of a list that fits. Hands back how long it takes. by: who says it, if that is somebody one can see
  say(id, by, o = {}) {
    if (Array.isArray(id)) id = id.find(k => Story.L[k] && Story.fits(Story.L[k]));
    const l = id && Story.get(id);
    if (!l) return 0;
    if (this.fast) return (Story.H[l.id] = (Story.H[l.id] || 0) + 1), 0;
    const p = by && (Array.isArray(by) ? by : by.pos && G.headOf(by)), secs = Story.utter(l, { p }), s = { ...Story.face(l), secs, force: !(HAS_VOICE() && Voice.ix && Voice.ix.lines[l.id]) }; // what nobody has recorded is always written
    if (HAS_VOICE()) s.parts = Voice.parts(l.id);
    if (o.radio !== undefined) s.radio = o.radio;
    UI.sub(s);
    Bus.emit('line', { id: l.id, who: l.who, secs });
    return secs + (o.gap === undefined ? 0.4 : o.gap);
  }
  // what nobody says: a caption
  tell(text, secs = max(1.8, text.length / 15 + 0.8)) {
    if (!this.fast) UI.say(text, secs);
    return secs + 0.2;
  }
  // white words on black: by id, or as they are. A promise
  card(id) {
    if (this.fast) return 0;
    return UI.black(Story.L[id] ? Story.L[id].text : id);
  }
  // in t seconds. sure: it has to happen, whatever is skipped
  at(t, fn, sure) {
    this.also(function* (s) {
      yield t;
      if (!s.fast || sure) fn(s);
    });
  }
  also(gen) {
    this.tracks.push({ g: gen(this, this.o), w: null });
  }
  // something he may do while he watches: the words stand at the foot of the picture until he takes it up. or(): something else that ends the waiting.
  // Resolves true when he has done it
  prompt(text, or) {
    return new Promise(done => {
      const q = (Scenes.asks = { text, or, run: (v = true) => {
        if (Scenes.asks !== q) return;
        Scenes.asks = null;
        UI.use(null);
        done(v);
      } });
      this.kept.push(() => q.run(false));
    });
  }
  // ───── the eye
  eye(of, o = {}) {
    if (this.fast) return;
    const raw = !Array.isArray(of) && typeof of === 'object' && of && of.l && of.p;
    this.hold();
    this.shot = new Shot(raw ? { ...of, ...o } : { ...o, of }, o.over ? this.last || (G.lastCam && { p: G.lastCam.pos, l: G.lastCam.look, f: G.cam.fov }) : null);
  }
  // he watches: the bars close, nothing can touch him
  hold() {
    if (this.held) return;
    this.held = true;
    G.cut = true;
    UI.bars(true);
    G.unlock();
    G.cine = { t: 0, d: 1e9, scene: this, skip: (typeof this.def.sure === 'function' ? this.def.sure() : this.def.sure) ? null : () => Scenes.skip(), f: () => (this.last = this.shot ? this.shot.now(G.raw) : { p: G.lastCam.pos, l: G.lastCam.look, f: G.cam.fov }) };
  }
  // …and the hands are his again; the scene may go on beside him. out: seconds in which the eye goes back to him. yaw: which way it looks then
  free(out = 1.3, yaw = G.player.yaw) {
    if (!this.held) return;
    this.held = false;
    const p = G.player, q = this.last;
    G.auto = null;
    p.gaze = null;
    Object.assign(G.cam, { yaw, pitch: 0.12, aim: null, spin: 0, f: [p.pos[0], p.pos[1] + 1.5, p.pos[2]] });
    G.cine = q && out > 0 && !this.fast ? { t: 0, d: out, out, about: 1, f: () => q } : null;
    G.cut = false;
    UI.bars(false);
    UI.hud(true);
  }
  // ───── light, sound, things
  // a lamp of the scene's own: comes up in `in` seconds, goes with the scene. l.to(k, secs) dims it
  light(p, c, r = 7, o = {}) {
    const l = { p, c: c.slice(), full: c, r, v: o.v === undefined ? 0.9 : o.v, k: o.in ? 0 : 1, go: 1, in: o.in || 0.01, to: (k, s = 1) => ((l.go = k), (l.in = max(0.01, s)), l) };
    this.lamps.push(l);
    return l;
  }
  // what the air is like meanwhile: fn(look, k) changes it, k goes to 1 in so many seconds, and back to 0 when the scene is over
  air(fn, secs = 1) {
    Scenes.airs.push((this.sky = { fn, k: 0, go: 1, in: secs, s: this }));
    return this.sky;
  }
  // a thing that is not there otherwise. Hands back { p, q, s, … } to be moved
  prop(mesh, p, yaw = 0, o = {}) {
    const a = { mesh, p, yaw, s: 1, act: { mesh: null, m: null, em: 1, rim: 0.2, ...o.act }, ...o };
    this.props.push(a);
    return a;
  }
  // holds a creature's clock (f.st, or the one named) where it is, so that it stays in the middle of what it does. Call what comes back, and it goes on
  still(f, at, key = 'st') {
    const h = [f, at, key];
    this.stills.push(h);
    return () => listDrop(this.stills, h);
  }
  // a place beside somebody: x to his left, z before him
  by(f, x, z, clear = true) {
    const B = Scenes.body(f), s = sin(B.yaw), c = cos(B.yaw), q = [B.p[0] + c * x + s * z, B.p[1], B.p[2] - s * x + c * z];
    if (clear) [q[0], q[2]] = World.collide(q[0], q[2], 0.36);
    q[1] = World.height(q[0], q[2], B.p[1] + 0.5);
    return q;
  }
  snd(name, p, o) {
    if (!this.fast) Snd.play(name, { p: p && p.pos ? p.pos : p, ...o });
  }
  music(k) {
    Snd.music(k);
  }
  fade(v, secs = 0.6) {
    UI.fade(v, this.fast ? 1 : secs * 1000);
    return secs;
  }
  // ───── how it goes on
  // is what this track waits for over? raw: seconds since it was asked last
  due(T, raw) {
    const w = T.w;
    if (!w) return true;
    w.t += raw;
    if (w.left !== undefined) return this.fast || w.t >= w.left - 1e-6;
    if (w.fn) return this.fast || w.fn() || w.t > (w.most || 10);
    return w.met || (w.cue && this.cues.delete(w.cue));
  }
  waits(v) {
    if (v === undefined || v === null) return this.fast ? null : { t: 0, left: 1 / 240 };
    if (typeof v === 'number') return v > 0 ? { t: 0, left: v } : null;
    if (typeof v === 'function') {
      if (this.fast && v.fast) v.fast();
      return { t: 0, fn: v, most: v.most };
    }
    if (typeof v === 'string') return this.ask({ t: 0, cue: v });
    const w = this.ask({ t: 0 });
    v.then(() => (w.met = true), e => (console.error('[scene]', e), (w.met = true)));
    return w;
  }
  // the player is asked something: from here on it is told in full again
  ask(w) {
    if (this.fast) {
      this.fast = false;
      this.asked = true;
    }
    return w;
  }
  step(raw) {
    if (this.over) return;
    if (G.region !== this.region || (G.mode !== 'play' && G.mode !== 'end') || (G.player.dead && !this.def.dead)) return this.finish(false);
    this.t += raw;
    for (const l of this.lamps) (l.k = l.k < l.go ? min(l.go, l.k + raw / l.in) : max(l.go, l.k - raw / l.in)), vmulTo(l.c, l.full, l.k);
    for (const [f, at, key] of this.stills) f[key] = min(f[key], at);
    const main = this.tracks[0];
    for (let i = 0; i < this.tracks.length; i++) {
      const T = this.tracks[i];
      let first = raw;
      for (let n = 0; n < 200 && !T.over && this.due(T, first); n++) {
        first = T.w && T.w.left !== undefined && !this.fast ? T.w.t - T.w.left : 0; // what was too much of a silence counts for the next
        let r;
        try {
          r = T.g.next();
        } catch (e) {
          console.error('[scene] ' + this.def.id, e.stack || e);
          if (window.STRICT) throw e;
          r = { done: true };
        }
        if (r.done) T.over = true;
        else T.w = this.waits(r.value);
        if (this.over) return;
      }
    }
    if (main.over) {
      // what was still going on beside it is told out
      if (this.tracks.some(T => !T.over)) {
        const f = this.fast;
        this.fast = true;
        for (const T of this.tracks) for (let n = 0; n < 200 && !T.over; n++) if ((T.over = T.g.next().done)) break;
        this.fast = f;
      }
      this.finish(true);
    }
  }
  finish(ok) {
    if (this.over) return;
    this.over = true;
    for (const T of this.tracks) if (!T.over) try { T.g.return(); } catch (e) { console.error('[scene]', e); }
    for (const f of this.kept) f();
    for (const a of Scenes.airs) if (a.s === this) a.go = 0;
    if (ok) this.free(this.def.out === undefined ? 1.3 : this.def.out);
    else if (this.held) {
      if (G.cine && G.cine.scene === this) G.cine = null;
      G.auto = null;
      G.player.gaze = null;
      if (G.mode === 'play') (G.cut = false), UI.bars(false), UI.hud(true);
    }
    if (Scenes.now === this) Scenes.now = null;
    Scenes.covers = false;
    G.player.wick = null;
    Story.busy = max(0, Story.busy - 1);
    Story.quiet = 0;
    this.end_(ok);
  }
}
// what the hero does in a scene. Each hands back something to wait for
class Actor {
  constructor(s) {
    this.s = s;
  }
  get p() {
    return G.player.pos;
  }
  // stands him somewhere, between two pictures. st: a clip he is in the middle of
  put(p, yaw = G.player.yaw, st) {
    const a = G.player;
    a.pos[0] = p[0];
    a.pos[2] = p[2];
    a.pos[1] = World.height(p[0], p[2], p[1] === undefined ? a.pos[1] : p[1] + 0.3);
    a.yaw = a.moveYaw = yaw;
    a.v = [0, 0];
    a.yv = 0;
    a.turnT = 0;
    G.auto = null;
    if (a.state !== (st || 'move')) st ? a.start(st, 60) : a.stop(60);
    a.mo.steps.fresh = a.mo.blend.fresh = true;
    a.body.fresh = 1;
    G.cam.f = [a.pos[0], a.pos[1] + 1.5, a.pos[2]];
  }
  // walks there: m 0.5 at an easy pace, 1 as fast as he runs without being chased. Skipped, he stands there
  go(to, o = {}) {
    const a = G.player, near = o.near || 0.3, w = () => {
      const d = dist2(a.pos, to), y = yawOf(a.pos, to);
      if (d < near) {
        G.auto = null;
        return true;
      }
      G.auto = { m: (o.m || 0.45) * (o.soft === false ? 1 : lerp(0.55, 1, sat((d - near) / 0.8))), y };
      return false;
    };
    w.most = o.most || 9;
    w.fast = () => this.put(to, o.yaw === undefined ? a.yaw : o.yaw);
    return w;
  }
  // a move of his (clips.js), and how long it takes
  do(clip, w = 12) {
    const c = HC[clip];
    if (!c) return 0;
    if (this.s.fast) {
      if (c.then) G.player.start(c.then, 60);
      else if (c.loop) G.player.start(clip, 60);
      return 0;
    }
    G.player.start(clip, w);
    return c.loop ? 0 : c.dur;
  }
  // a small thing he does standing
  idle(clip) {
    if (this.s.fast) return 0;
    G.player.mo.startFidget(clip);
    return HC[clip].dur;
  }
  up() {
    const a = G.player;
    if (a.state === 'move') return 0;
    if (this.s.fast || a.state !== 'kneel') return a.stop(10), 0.2;
    a.start('rise', 10);
    return 1.9;
  }
  face(q, secs = 0.6) {
    const a = G.player, y = typeof q === 'number' ? q : yawOf(a.pos, Scenes.body(q).p);
    if (this.s.fast) a.yaw = y;
    else a.turnTowards(y, secs);
    return min(secs, 0.5);
  }
  // the cape over his lantern, or off it again
  cover(on = true) {
    Scenes.covers = on;
    if (this.s.fast) on = false;
    if (on) Dark.cover(G.player);
    else Dark.show(G.player);
  }
  // his eyes: at somebody, a place, or as he likes (nothing)
  look(q) {
    G.player.gaze = !q ? null : typeof q === 'function' ? q : Array.isArray(q) ? () => q : () => Scenes.body(q).head || q.pos;
  }
}
const Scenes = {
  defs: {},
  now: null,
  airs: [],
  // def: the generator, or { play, sure: it cannot be skipped, dead: it goes on over his body, out: seconds the eye takes back to him }
  add(id, def) {
    this.defs[id] = { ...(typeof def === 'function' ? { play: def } : def), id };
  },
  play(id, o = {}) {
    const d = typeof id === 'string' ? this.defs[id] : { play: id, id: 'scene' };
    if (!d) return console.warn('no scene ' + id), Promise.resolve(false);
    if (this.now) this.run(this.now);
    const s = (this.now = new Telling(d, o));
    Story.busy++;
    if (!d.keeps) Story.drop(); // keeps: what is waiting to be said can be said afterwards
    s.tracks.push({ g: d.play(s, o), w: null });
    s.step(0);
    return s.done;
  },
  step(raw) {
    if (this.now) this.now.step(raw);
    const gone = [];
    for (const a of this.airs) {
      a.k = a.go ? min(1, a.k + raw / a.in) : max(0, a.k - raw / 1.2);
      if (!a.go && a.k <= 0) gone.push(a);
    }
    if (gone.length) this.airs = this.airs.filter(a => !gone.includes(a));
    if (this.now && !this.now.over) for (const a of this.now.props) this.draw(a);
  },
  draw(a) {
    const m = (a.act.mesh = typeof a.mesh === 'string' ? Assets.all[a.mesh] : a.mesh);
    if (!m || a.hide) return;
    a.act.m = a.m || m4trs(a.p, a.q || qaxis(0, 1, 0, a.yaw), a.s);
    R.actors.push(a.act);
  },
  // the player has seen enough: the rest of it in one breath
  skip() {
    const s = this.now;
    if (!s) return;
    s.asked = false;
    s.fast = true;
    UI.sub(null);
    if (HAS_VOICE()) Voice.hush(0.1);
    UI.vis('name', 0);
    s.step(0);
    if (!s.over && s.held) {
      // it asks him something: from there on it is seen again
      s.held = false;
      s.hold();
    }
  },
  // told out at once, because another one begins
  run(s) {
    s.fast = true;
    for (let i = 0; i < 50 && !s.over; i++) {
      for (const T of s.tracks) if (T.w) T.w.met = true;
      s.step(0);
      s.fast = true;
    }
    if (!s.over) s.finish(false);
  },
  cue(k) {
    if (this.now) this.now.cues.add(k);
  },
  covers: false, // his lantern may stay under the cape while he watches
  asks: null, // what he may do now, while he watches
  stick: 0, // for how long he has pushed the stick meanwhile
  // what his hands do while he only watches (G.steer)
  hands(I) {
    if (!this.now) return;
    this.stick = I.mag > 0.4 ? this.stick + G.raw : 0;
    if (!this.asks) return;
    if (this.asks.or && this.asks.or()) return this.asks.run(false);
    for (const a of Input.take()) if (a === 'use' && this.asks) this.asks.run();
  },
  mood(l) {
    for (const a of this.airs) a.fn(l, smooth(0, 1, a.k));
  },
  lights(L) {
    if (this.now) for (const l of this.now.lamps) if (l.k > 0.01) L.push(l);
  },
  // what a picture has to know of somebody: where his feet are, which way he faces, how high and how wide he is, where his head is
  body(q) {
    if (typeof q === 'function') q = q();
    if (q === 'hero' || q === G.player) {
      const p = G.player, H = p.rig.P[5];
      return { p: p.pos, yaw: p.yaw, h: max(0.9, H[1] + 0.27 - p.pos[1]), w: 0.8, head: H };
    }
    if (typeof q[0] === 'number') return { p: q, yaw: 0, h: 1, w: 1 };
    if (!q.pos) return { yaw: 0, h: 1, w: 1, ...q, p: typeof q.p === 'function' ? q.p() : q.p };
    const head = G.headOf(q);
    let top = head[1] + 0.2;
    if (q.caps) for (const c of q.caps()) top = max(top, c[0][1] + c[2], c[1][1] + c[2]);
    return { p: q.pos, yaw: q.yaw || 0, h: max(0.6, top - q.pos[1]), w: max(0.8, (q.r || 0.4) * 2.4), head };
  },
};
Bus.on('frame', t => Scenes.step(t.raw));

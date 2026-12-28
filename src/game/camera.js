// ───────────────────────── the camera: over the shoulder, on the foe, and in scenes ─────────────────────────
// Every picture is composed anew: whom it is about (subject), from which side of him (sides), how far away and how low to look so that he and his foe fit
// into the part of the screen that no thumb covers (span), and how much room there is behind him (room). When he watches nobody, the eye goes round him to where
// there is room (aside). Whoever is still in the way is seen through, and scenery opens round the two (veils).
// G.cam: yaw, pitch   where the eye stands: behind him as seen along yaw, higher with pitch. tilt: how much lower than that it looks
//        f            the point it goes round: his chest, a little late
//        dist, d      how far off it would like to stand, and how far off it stands. out: that and how quickly it changes
//        side         how far past him it looks, in metres. More than 0: past his right shoulder, so that he is left of the middle
//        round        how far it has gone round him to see his foe beside him and not behind him
// A scene is G.cine = { t: 0, d: seconds, out: how long it eases back, f(t, cine) → { p, l, f, dof, dd, pk }, end() {}, skip() {} }:
// p eye, l looked at, f field of view (times pk on an upright phone), dof blur, dd its distance. skip() makes good whatever the scene was still to do.
const VIEW = {
  // walk, fight: how far off the eye stands, by himself and in a duel. most: no farther than this, and a metre more for a keeper. he: how far from the middle he stands, walking and fighting,
  // as a share of half the width. up: how high the eye stands in a duel. low, top: he and his foe belong between these heights of the picture (−1 … 1), the
  // second ones when a great foe's bar is on the screen. turn: as far round him as it goes. tilt: how much lower it looks when he watches nobody, and with that bar
  desk: { walk: 3.8, fight: 3.4, most: 7.6, he: [0.13, 0.19], up: 0.12, low: [-0.9, -0.74], top: [0.76, 0.76], turn: 0.62, tilt: [0, 0.05] },
  wee: { walk: 3.5, fight: 3.2, most: 7, he: [0.12, 0.17], up: 0.13, low: [-0.92, -0.7], top: [0.66, 0.66], turn: 0.62, tilt: [0, 0.05] }, // a phone on its side: small, and thumbs in both corners
  port: { walk: 4.3, fight: 4.2, most: 8.6, he: [0.07, 0.12], up: 0.26, low: [-0.42, -0.42], top: [0.58, 0.48], turn: 0.46, tilt: [0.115, 0.03] }, // held upright: thumbs on the lower third
};
// how it stands before anything has moved it
const EYE = () => ({ yaw: 0, pitch: 0.12, tilt: 0, climb: 0, f: [0, 1.5, 0], dist: 3.8, d: 3.8, out: { x: 3.8, v: 0 }, side: 0.34, round: 0, hand: 1, wide: 0, spin: 0, rate: 0, was: undefined, lead: 0, over: 0, fov: 0.9, idle: 0, who: null, aim: null, to: null, crown: null, stay: 0, weigh: 0, kept: 9, thin: 1, iris: 0 });
const EITHER = [-0.56, -0.36, -0.2, -0.09, 0.09, 0.2, 0.36, 0.56]; // where else it feels for land (G.camera)
const SIDES = [0, -0.2, 0.24, 0.5]; // what else it tries, farther round him or less far (G.sides)
// does the land stand over the line from F, t metres along it?
const landOver = (F, dx, dz, dy, t) => World.land(F[0] + dx * t, F[2] + dz * t) > F[1] + dy * t + 0.17;
Object.assign(G, {
  // How far from F, up to `far`, the eye may go before something solid comes between them. dx, dz: how far that takes it over the ground, for each metre;
  // dy: how far up. A solid that ends below that line is no wall (its .top, or [3] where something of the game's own stands), and neither is a pole or a
  // post that is far enough from the eye to cover little of the picture (cam.thin)
  room(F, dx, dz, far, dy = 0) {
    const nearby = World.blockers(F[0], F[2], far + 0.22),
      count = nearby.length,
      A = dx * dx + dz * dz;
    let dd = far,
      pole = 0;
    for (let i = 0; i < count + this.beacons.length; i++) {
      let ox, oz, r, top;
      if (i < count) {
        const s = nearby[i];
        ox = F[0] - s[0];
        oz = F[2] - s[1];
        r = s[2] + 0.22;
        top = s.top === undefined && s[3] < 99 ? s[3] : s.top;
      } else {
        const b = this.beacons[i - count];
        if (!b.act || dist2(b.p, F) >= far + 1.2) continue;
        ox = F[0] - b.p[0];
        oz = F[2] - b.p[2];
        r = 0.79 + 0.22;
      }
      const Bq = ox * dx + oz * dz,
        C = ox * ox + oz * oz - r * r;
      if (C < 0) {
        // his shoulder leans on it already: not into the thing, that is all
        if (Bq < -0.1 * sqrt(A) && r > 0.8 && (top === undefined || F[1] - 0.5 < top)) dd = min(dd, 0.4);
        continue;
      }
      const D = Bq * Bq - A * C;
      if (D <= 0) continue;
      const q = sqrt(D),
        t = (-Bq - q) / A,
        T = (q - Bq) / A;
      // what is low enough does not hide him from the hips up: the line from there to the eye passes over it
      if (t < 0.3 || t > dd || (top !== undefined && F[1] - 0.5 * (1 - t / far) + dy * t > top + 0.1 && F[1] - 0.5 * max(0, 1 - T / far) + dy * T > top + 0.1)) continue;
      if (r < 0.54) pole = max(pole, t);
      else dd = t;
    }
    if (pole && pole < dd && pole > dd - this.cam.thin) dd = pole;
    // floors and walls above, below and behind (world/levels.js)
    if (World.dk.size) {
      const E = (this._eye = this._eye || [0, 0, 0]);
      E[0] = F[0] + dx * (dd + 0.3);
      E[1] = F[1] + dy * (dd + 0.3);
      E[2] = F[2] + dz * (dd + 0.3);
      const k = World.through(F, E, false, true);
      if (k < 1) dd = max(0.3, k * (dd + 0.3) - 0.3);
    }
    // the ground where it rises: banks, cliffs
    for (let t = 0.7, free = 0.3; t < dd + 0.7; t += 0.7) {
      const q = min(t, dd);
      if (World.height(F[0] + dx * q, F[2] + dz * q) + 0.24 > F[1] + dy * q) {
        for (let i = 0, to = q; i < 3; i++) {
          const m = (free + to) / 2;
          if (World.height(F[0] + dx * m, F[2] + dz * m) + 0.24 > F[1] + dy * m) to = m;
          else free = m;
        }
        dd = free;
        break;
      }
      free = q;
    }
    return dd;
  },
  // How far the eye may go before the land stands higher over its line than it can be lifted (seat). Things open where they are in its way (R.way), land does not
  bank(F, dx, dz, far, dy) {
    for (let t = 0.8, free = 0.4; t < far + 0.4; t += 0.4) {
      let q = min(t, far);
      if (landOver(F, dx, dz, dy, q)) {
        for (let i = 0; i < 4; i++) {
          const m = (free + q) / 2;
          if (landOver(F, dx, dz, dy, m)) q = m;
          else free = m;
        }
        return max(0.4, free - 0.12);
      }
      free = q;
    }
    return far;
  },
  // The eye keeps clear of the ground, and does not look into the boards of a floor it is close under or upon
  seat(q, raw) {
    const c = this.cam,
      [x, y, z] = q,
      g = max(World.height(x, z, y - 0.3), 0) + 0.28;
    let to = max(y, g);
    if (World.dk.size) {
      const u = World.ceil(x, z, y - 0.3) - 0.3;
      if (to > u) to = max(u, g - 0.1);
    }
    c.seat = raw ? damp(c.seat || 0, to < g + 1e-3 && to > y ? to - y : clamp(to - y, -0.7, 0), 16, raw) : c.seat || 0;
    if (abs(c.seat) < 1e-4) c.seat = 0;
    q[1] = max(raw ? y + c.seat : y, g - 0.14);
  },
  // Whom the picture is about: the foe he watches. One that has just fallen keeps it for a moment, unless another is upon him
  subject(raw) {
    const c = this.cam,
      p = this.player,
      lk = p.lock && !p.lock.dead ? p.lock : null,
      was = c.who;
    if (lk === was) return lk;
    if (was && was.dead && !was.gone && c.stay < 0.65 && !(lk && dist2(lk.pos, p.pos) < (lk.state === 'attack' ? 6 : 2.8))) {
      c.stay += raw;
      return was;
    }
    c.who = lk;
    c.stay = 0;
    c.crown = null;
    return lk;
  },
  // the others who are upon him, near enough to matter
  company(lk) {
    const L = (this._company = this._company || []),
      p = this.player;
    L.length = 0;
    for (const f of this.foes) if (f !== lk && this.awake(f) && !f.gone && !f.far && f.state !== 'calm' && f.state !== 'emerge' && off3(f.pos, p.pos) < 6.5) L.push(f);
    return L;
  },
  // He fights without watching anybody, and leaves the view alone: whoever stands right behind him in the picture is let out at his side, slowly. Whoever has hold of him, wider
  // and sooner. → how fast to turn
  beside(raw, near, D, spin) {
    const c = this.cam, p = this.player, held = p.state === 'held';
    let f = null, d = held ? 3.4 : 2.6;
    for (const o of near) {
      const e = dist2(o.pos, p.pos);
      if (e < d) (d = e), (f = o);
    }
    c.by = f ? c.by || 0 : 0;
    if (!f || (!held && c.idle < 0.7)) return spin;
    const off = wrapA(yawOf(p.pos, f.pos) - c.yaw), want = held ? 0.95 : 0.2 + 0.24 * smooth(2.6, 1.2, d);
    if (abs(off) > want || abs(off) > 1.5) return spin;
    if (!c.by) {
      // to the side to which he stands already, unless there is no room for the eye
      const at = [p.pos[0], p.pos[1] + 1.5, p.pos[2]], free = s => this.room(at, -sin(c.yaw - s * want), -cos(c.yaw - s * want), D, 0.12);
      c.by = off < 0 ? -1 : 1;
      if (free(c.by) < min(D, free(-c.by)) - 0.6) c.by = -c.by;
    }
    return -c.by * (held ? 1.9 : 0.75) * smooth(0, 0.16, want - off * c.by);
  },
  // Past which shoulder to look at the foe who stands `d` off in the direction y: 1 the right one, -1 the left. Weighed a few times a second: the room behind him,
  // whom of the others that shows, and who would stand in front of him. It does not change its mind for little
  sides(raw, V, y, d, D, up, tx, near) {
    const c = this.cam,
      p = this.player;
    c.weigh -= raw;
    c.kept += raw;
    if (c.weigh > 0) return;
    c.weigh = 0.14;
    const at = [p.pos[0], p.pos[1] + 1.5, p.pos[2]],
      its = this.heartOf(c.who),
      cu = cos(up),
      zh = D * cu,
      was = c.hand,
      go = c.wide;
    let best = 1e9,
      hand = was,
      wide = go;
    for (let i = 0; i < 8; i++) {
      const s = i < 4 ? was : -was,
        w = SIDES[i & 3],
        a = y + s * (this.past(V, d, zh, tx, c.who) + w),
        fx = sin(a),
        fz = cos(a),
        free = this.room(at, -fx * cu, -fz * cu, D, sin(up)),
        ex = at[0] - fx * free * cu - fz * s * V.he[1] * tx * zh, // where the eye would be
        ez = at[2] - fz * free * cu + fx * s * V.he[1] * tx * zh;
      let cost = (s === was ? 0 : c.kept < 1.6 ? 1.2 : 0.4) + abs(w) * 0.8 + abs(w - go) * 0.5 + 2.4 * pow(1 - free / D, 2) + (free < 1.7 ? 1.2 : 0);
      const hx = (at[0] - ex) * -fz + (at[2] - ez) * fx,
        hz = (at[0] - ex) * fx + (at[2] - ez) * fz;
      if (this.hidden(ex, at[1] + free * sin(up), ez, c.who)) cost += 1.2;
      const tz = (its[0] - ex) * fx + (its[2] - ez) * fz,
        apart = abs(((its[0] - ex) * -fz + (its[2] - ez) * fx) / max(tz, 0.3) - hx / max(hz, 0.3));
      cost += 0.8 * sat(1 - apart / (0.2 / max(hz, 0.3) + (0.5 * c.who.r) / max(tz, 0.3)));
      for (const f of near) {
        const ox = f.pos[0] - ex,
          oz = f.pos[2] - ez,
          z = ox * fx + oz * fz,
          x = ox * -fz + oz * fx,
          k = f.state === 'attack' || dist2(f.pos, p.pos) < 2.6 ? 1 : 0.5;
        if (z < 0.3) cost += 0.5 * k;
        else if (abs(x) > z * tx * 0.94) cost += 0.42 * k;
        else if (z < hz - 0.2 && abs(x / z - hx / max(hz, 0.3)) < (f.r + 0.34) / z) cost += 0.9;
      }
      if (cost < best) {
        best = cost;
        hand = s;
        wide = w;
      }
    }
    if (hand !== was) c.kept = 0;
    c.hand = hand;
    c.wide = wide;
  },
  // how high f reaches as it stands: the top of what can be struck of it, looked up a few times a second
  // where a creature is looked for: where it stands, or its heart, if that is somewhere else (a flood of candles has it anywhere in it)
  heartOf(f) {
    const q = f.core(), r = (f.r || 0.5) + 0.15, w = smooth(r, r + 0.6, hyp(q[0] - f.pos[0], q[2] - f.pos[2])), o = (this._heart = this._heart || [0, 0, 0]);
    o[0] = lerp(f.pos[0], q[0], w);
    o[1] = f.pos[1];
    o[2] = lerp(f.pos[2], q[2], w);
    return o;
  },
  crownOf(f) {
    const c = this.cam;
    if (c.high && c.high.f === f && c.high.t > this.time) return c.high.y;
    let y = this.headOf(f)[1];
    if (f.caps && !f.dead) for (const q of f.caps()) y = max(y, q[0][1] + q[2], q[1][1] + q[2]);
    c.high = { f, t: this.time + 0.2, y: max(y + 0.08 * (y - f.pos[1]), f.pos[1] + 1.2) };
    return c.high.y;
  },
  // is there anything solid between the eye at x, y, z and the middle of f?
  hidden(x, y, z, f) {
    const q = f.pos,
      dx = q[0] - x,
      dz = q[2] - z,
      A = dx * dx + dz * dz || 1,
      dy = q[1] + 1.1 - y;
    for (const s of World.blockers(q[0], q[2], 7)) {
      const ox = s[0] - x,
        oz = s[1] - z,
        t = (ox * dx + oz * dz) / A;
      if (t < 0.08 || t > 0.96 || abs(ox * dz - oz * dx) > s[2] * 0.8 * sqrt(A)) continue;
      const top = s.top === undefined && s[3] < 99 ? s[3] : s.top;
      if (!(top < y + dy * t)) return true;
    }
    return false;
  },
  // how far round him the eye goes for his foe to stand clear of him in the picture
  past(V, d, zh, tx, f) {
    const his = 0.36,
      its = 0.16 + 0.9 * clamp(f ? f.r : 0, 0.34, 1.1);
    // a little more than that from farther off, so that the view does not swing in and out with every step
    return clamp(Math.asin(sat((his + its + d * (his / zh - V.he[1] * tx)) / max(d, 0.6))), V.turn * 0.5 * (1 - 0.8 * smooth(3, 9, d)), V.turn * (1 + 0.5 * smooth(2, 0.9, d))); // breast to breast it takes more, and there is room for it in the picture
  },
  // How far down it has to look, at the least and at the most, for his feet and the crowns of both to lie between V.low and V.top, from D off and `up` high.
  // y: the height of the point it goes round; tv: the tangent of half the view
  span(V, tv, D, up, y, crown, d) {
    const S = (this._span = this._span || [0, 0]),
      p = this.player.pos[1],
      bar = this.bossF ? 1 : 0,
      z = D * cos(up);
    y += D * sin(up);
    S[0] = atan2(y - p, z) - Math.atan(-V.low[bar] * tv);
    S[1] = min(atan2(y - crown, z + d), atan2(y - p - 1.98, z)) + Math.atan(V.top[bar] * tv);
    return S;
  },
  // Whoever stands between the eye and him is seen through, and so is he when the eye has no room and is upon him
  veils(pos, raw) {
    const p = this.player,
      h = p.rig.P[5] || p.rig.P[1],
      c = this.cam,
      on = this.mode === 'play' && !this.cine && !this.rc,
      set = (o, acts, cloths, k) => {
        const was = o.sheer || 0;
        if (!was && !k) return;
        const v = (o.sheer = k || was > 0.02 ? damp(was, k, 11, raw) : 0);
        for (const a of acts) a.sheer = v;
        if (cloths) for (const a of cloths) a.sheer = v;
      };
    set(c, p.body.actors, p.body.cloths, on ? 0.86 * (1 - smooth(0.42, 0.98, vdist(pos, h))) : 0);
    const ax = p.pos[0] - pos[0],
      az = p.pos[2] - pos[2],
      l = hypot(ax, az) || 1;
    for (const f of this.foes) {
      if (f.far || f.gone || !(f.acts || f.act)) continue;
      let k = 0;
      if (on && f !== c.who && !f.dormant) {
        const ox = f.pos[0] - pos[0],
          oz = f.pos[2] - pos[2],
          z = (ox * ax + oz * az) / l,
          x = abs(ox * az - oz * ax) / l;
        if (z < l - 0.25 && z > -f.r - 0.4) k = 0.8 * (1 - smooth(f.r + 0.15, f.r + 0.6, x)) * (1 - smooth(l - 0.9, l - 0.25, z)) * (1 - 0.6 * smooth(2.6, 4.5, z));
      }
      set(f, f.acts || (f.act._l = f.act._l || [f.act]), f.cloths, k);
    }
    // Scenery opens round him, and round the foe he watches if that one is not far off (R.way)
    const W = R.way,
      show = this.cine && this.cine.scene && this.cine.scene.last && this.cine.scene.last.c, // in a scene: round whatever it is about (core/scenes.js)
      open = this.mode === 'play' && (!this.cine || show),
      f = !show && c.who && !c.who.gone ? c.who : null,
      high = f ? max(1.2, (c.crown === null ? this.crownOf(f) : c.crown) - f.pos[1]) : 0;
    c.iris = open && f ? damp(c.iris, smooth(10, 7, dist2(f.pos, p.pos)), 5, raw) : 0;
    W[0] = show ? show[0] : p.pos[0];
    W[1] = show ? show[1] : p.pos[1] + 1.05;
    W[2] = show ? show[2] : p.pos[2];
    W[3] = open ? 1.1 : 0;
    // Bridges and towers open only while a post, a rail or a wall of theirs is in the way: drawn like that they are dearer
    if (World.dk.size) {
      const t = [W[0], W[1], W[2]];
      let bar = open && World.through(pos, t, true, true) < 1;
      if (open && !bar)
        for (const s of World.blockers((pos[0] + t[0]) / 2, (pos[2] + t[2]) / 2, l / 2)) {
          if (!s.post) continue;
          const u = sat(((s[0] - pos[0]) * ax + (s[1] - pos[2]) * az) / (l * l)),
            y = pos[1] + (t[1] - pos[1]) * u;
          if (hypot(pos[0] + ax * u - s[0], pos[2] + az * u - s[1]) < s[2] + 0.3 && y < s.top + 0.3 && y > s.lo) {
            bar = true;
            break;
          }
        }
      c.bars = bar ? 0.35 : max(0, (c.bars || 0) - raw);
      R.openWorks = c.bars > 0;
    } else R.openWorks = false;
    if (f) {
      W[4] = f.pos[0];
      W[5] = f.pos[1] + high * 0.5;
      W[6] = f.pos[2];
    }
    W[7] = c.iris > 0.02 ? c.iris * clamp(max(0.6 + f.r, 0.4 * high), 1, 2.2) : 0;
  },
  // Squeezed in close above him it must not look past him: he stays off the lower rim of the picture, and off the upper
  onHim(q, look, tv) {
    const c = this.player.rig.P[3],
      dx = look[0] - q[0],
      dz = look[2] - q[2],
      far = max(1e-3, hypot(dx, dz)),
      d = hypot(c[0] - q[0], c[2] - q[2]),
      his = Math.atan2(q[1] - c[1], max(0.05, d)),
      now = Math.atan2(q[1] - look[1], far),
      most = Math.atan(tv) * lerp(0.45, 0.74, smooth(1, 3, d)),
      l = now + max(0, his - now - most) + min(0, his - now + most);
    return l === now ? look : [q[0] + (dx / far) * cos(l) * 4, q[1] - sin(l) * 4, q[2] + (dz / far) * cos(l) * 4];
  },
  // the last word: out of the land. A little is a lift, and from a cliff it goes back along the line to him
  unearth(q, c) {
    const deep = (x, y, z) => World.land(x, z) + 0.12 - y, d = deep(q[0], q[1], q[2]);
    if (d <= 0) return;
    if (d < 0.35) return void (q[1] += d);
    let a = 0.1, b = 1;
    for (let i = 0; i < 6; i++) {
      const m = (a + b) / 2;
      if (deep(lerp(c[0], q[0], m), lerp(c[1], q[1], m), lerp(c[2], q[2], m)) > 0) b = m;
      else a = m;
    }
    for (let i = 0; i < 3; i++) q[i] = lerp(c[i], q[i], a);
  },
  // Part of the way from a to b, w = 0 … 1: round c, and not straight past him, which would bring the eye up to his face
  // keep: where it remembers from picture to picture which way round it is going. With the two right across from each other either way is as short, and an eye that
  // changed its mind about it would be on the other side of him at once
  arc(a, b, w, c, keep) {
    const x = a[0] - c[0],
      z = a[2] - c[2],
      X = b[0] - c[0],
      Z = b[2] - c[2],
      y = atan2(x, z),
      turn = wrapA(atan2(X, Z) - y),
      round = (keep.round = keep.round === undefined ? turn : keep.round + wrapA(turn - keep.round)),
      o = y + round * w,
      r = lerp(hypot(x, z), hypot(X, Z), w),
      h = lerp(a[1], b[1], w);
    // What stands on the rest of its way counts before it is there, so that the eye comes in early and gently. A post it passes in a moment is
    // opened anyhow (R.way), and no reason to come up to his neck
    const on = w >= (keep.w || 0) ? 0.11 : -0.11;
    let room = 1;
    keep.w = w;
    if (w > 0.02 && w < 0.98 && r > 0.6)
      for (let i = 0; i < 4; i++) {
        const u = y + round * clamp(w + i * on, 0, 1);
        room = min(room, max(0.45, min(r, this.room(c, sin(u), cos(u), r, (h - c[1]) / r)) / r) + i * 0.07);
      }
    const free = r * (keep.open = keep.open === undefined ? room : damp(keep.open, room, room < keep.open ? 9 : 4, this.raw));
    return [c[0] + sin(o) * free, lerp(c[1], h, free / max(r, 1e-3)), c[2] + cos(o) * free];
  },
  // What to keep in the picture while he watches nobody: [where, how far from the middle it may drift]. The foe he is fighting, or the anchor while it is out
  drift() {
    const p = this.player,
      f = p.aimF && !p.aimF.dead && !p.aimF.gone ? p.aimF : null,
      at = p.cast;
    if (p.dead) return null;
    if (at.on && at.o && at.phase !== 'wind' && at.phase !== 'ring' && at.phase !== 'swing') return [at.o, 0.22];
    return f && p.wary > 0 && dist2(f.pos, p.pos) < 7 ? [f.pos, 0.5] : null;
  },
  // Nobody watched, and his back to something: how far to go round him to where the eye has room, with `at` still in the picture if it can be. 0: it can stay
  aside(raw, D, up, tx, at) {
    const c = this.cam;
    c.weigh -= raw;
    if (c.weigh <= 0) {
      c.weigh = 0.14;
      // The room in 25 directions, a quarter apart, as a share of what it would like. One is as good as the worse of its two neighbours: not along the edge of a wall
      const L = (this._round = this._round || new Float32Array(25)),
        F = (this._from = this._from || [0, 0, 0]),
        cu = cos(up),
        su = sin(up),
        free = i => {
          const y = c.yaw + (i - 12) * 0.25,
            x = sin(y),
            z = cos(y);
          F[0] = c.f[0] - z * c.side;
          F[1] = c.f[1];
          F[2] = c.f[2] + x * c.side;
          return (L[i] = min(1, this.room(F, -x * cu, -z * cu, D, su) / D));
        },
        now = min(free(11), free(12), free(13)),
        was = c.to === null ? 0 : wrapA(c.to - c.yaw);
      c.to = null;
      if (now < (was ? 0.9 : 0.6)) {
        const y = at ? wrapA(yawOf(this.player.pos, at) - c.yaw) : 0,
          half = Math.atan(tx);
        let best = 2 * (1 - now) - 0.25; // it has to be worth the turn
        for (let i = 0; i < 25; i++) if (i < 11 || i > 13) free(i);
        for (let i = 1; i < 24; i++) {
          const a = (i - 12) * 0.25,
            cost = 2 * (1 - min(L[i - 1], L[i], L[i + 1])) + abs(a) * 0.3 + (a * was < 0 ? 0.3 : 0) + (at ? 0.7 * smooth(0.8, 1.2, abs(wrapA(y - a)) / half) : 0);
          if (cost < best) {
            best = cost;
            c.to = c.yaw + a;
          }
        }
      }
    }
    return c.to === null ? 0 : wrapA(c.to - c.yaw);
  },
  // which way "forward" on the stick goes: with a foe in view, half way between where the eye looks and the foe
  heading() {
    const c = this.cam;
    return c.yaw - c.round * 0.5;
  },
  // How steeply the floor rises behind him, where the eye would have to be, and before him, where he is going, as angles
  grade(raw, c, p) {
    const S = c.grade || (c.grade = { b: 0, a: 0, t: 0, B: 0, A: 0 });
    if ((S.t -= raw) < 0) {
      S.t = 0.1;
      const s = sin(c.yaw), k = cos(c.yaw), y = p.pos[1], at = (d, up) => World.height(p.pos[0] + s * d, p.pos[2] + k * d, y + up) - y;
      S.B = p.aloft ? 0 : clamp(Math.atan(max(at(-1.2, 1.1) / 1.2, at(-2.4, 2.1) / 2.4, at(-3.4, 2.9) / 3.4)), 0, 0.9);
      S.A = p.aloft ? 0 : clamp(Math.atan((at(2, 1.8) / 2 + at(4, 3.4) / 4) / 2), -0.62, 0.62);
    }
    S.b = damp(S.b, S.B, 5, raw);
    S.a = damp(S.a, abs(S.A) < 0.08 ? 0 : S.A, 3, raw);
    return [S.b, S.a];
  },
  camera(raw, dt, I) {
    const c = this.cam,
      p = this.player,
      asp = Stage.w / Stage.h,
      port = asp < 1,
      V = port ? VIEW.port : Stage.h < 520 ? VIEW.wee : VIEW.desk;
    let fov = port ? lerp(1.16, 0.96, sat((asp - 0.45) / 0.5)) : 0.9;
    const m = p.rig.P[1],
      lk = this.subject(raw),
      near = this.company(lk),
      n = near.length,
      tv = Math.tan(fov / 2),
      tx = tv * asp;
    c.thin = 0.95 / tx;
    c.idle += raw;
    if (abs(I.cx) + abs(I.cy) > 0.001) {
      c.idle = 0;
      this.did.look = (this.did.look || 0) + abs(I.cx);
    }
    // a body going round on the chain passes between him and the eye: farther back, and higher
    const swing = p.state === 'castO' || (p.cast.phase === 'come' && I.castHeld);
    c.over = damp(c.over, swing ? 1 : 0, swing ? 6 : 2.5, raw);
    let dist = (lk ? V.fight : V.walk) + min(n * 0.36, 1.1) + (swing ? (port ? 0.8 : 1.3) : 0),
      low = V.tilt[this.bossF ? 1 : 0] - 0.5 * c.climb;
    if (lk) {
      const at = this.heartOf(lk),
        y = yawOf(p.pos, at),
        d = dist2(p.pos, at),
        tall = lk.tall || 0, // 0 about our size … 1 a keeper five metres high, and more for one who hangs from the roof
        away = smooth(2.4, 6, d), // a duel is seen from close by and low. Whoever has several to watch, or one far off, needs to see the ground between them
        up = (V.up + 0.07 * away) * (1 - 0.6 * tall) + min(n * 0.055, 0.15);
      // quick to follow it up, slow to come down again: what bobs shall not rock the picture
      const crown = this.crownOf(lk);
      c.crown = c.crown === null ? crown : damp(c.crown, crown, crown > c.crown ? 6 : 0.6, raw);
      dist += 0.4 * away;
      // as far back as both of them need
      const most = V.most + tall;
      for (let k = 0; k < 4 && dist < most; k++) {
        const [lo, hi] = this.span(V, tv, dist, up, p.pos[1] + 1.5, c.crown, d);
        if (lo - hi < 0.002) break;
        dist = min(most, dist * (1 + (lo - hi) * 1.3));
      }
      this.sides(raw, V, y, d, dist, up, tx, near);
      const held = p.state === 'held'; // somebody has hold of him: from the side one sees who, and how
      c.round = damp(c.round, c.hand * (this.past(V, d, dist * cos(up), tx, lk) + c.wide + (held ? 0.5 : 0)), held ? 3 : 1.7, raw);
      // It turns as a head does: gathers way, and comes to rest without a jolt. Very near, where a step changes the direction to him by half a circle, it waits
      const aim = y + c.round,
        // quicker when he is about to leave the picture
        out = smooth(0.55, 1, abs(wrapA(y - c.yaw)) / Math.atan(tx)),
        w = lerp(1.4, 5 + 3 * out, smooth(0.25, 1.5, d)),
        turn = c.aim === null ? 0 : clamp(wrapA(aim - c.aim) / max(raw, 1e-3), -3, 3),
        off = wrapA(aim - c.yaw),
        by = sign(off) * max(0, abs(off) - 0.05 * (1 - out)); // not for every little step
      c.lead = damp(c.lead, 0.7 * turn * smooth(0.6, 2, d), 5, raw);
      c.aim = aim;
      c.spin = clamp(c.spin + (by * w * w - 2 * w * (c.spin - c.lead)) * raw, -3 - out, 3 + out);
      c.yaw += c.spin * raw;
      c.pitch = damp(c.pitch, up, 3.2, raw);
      // How low to look from where the eye really is: half way between the two. Where not both fit, his feet are the first to go
      const [lo, hi] = this.span(V, tv, c.d, c.pitch + c.climb, c.f[1], c.crown, d);
      low = lerp(lo, hi, 0.5 + 0.16 * smooth(0, 0.2, lo - hi)) - c.pitch - c.climb;
      if (!port) fov += tall * 0.08;
      if (!Input.touch) {
        c.yaw += I.cx * 0.3;
        if (abs(I.cx) > 0.2) {
          const n = this.pickTarget(I.cx > 0 ? 1 : -1);
          if (n && (this._sw || 0) < this.time) {
            this._sw = this.time + 0.5;
            this.lockOn(n);
          }
        }
      } else if (abs(I.cxr || 0) > 0.85 && (this._sw || 0) < this.time) {
        const n = this.pickTarget(I.cxr < 0 ? 1 : -1);
        this._sw = this.time + 0.5;
        if (n) this.lockOn(n);
      }
    } else {
      c.aim = null;
      c.round = damp(c.round, 0, 4, raw);
      c.yaw += I.cx;
      c.pitch = clamp(c.pitch + I.cy, -0.42, 0.95);
      // it helps a little while the player does not steer it, and never takes over
      let spin = 0;
      if (c.idle > 1.0 && p.sp > 1 && !this.cut) {
        const a = wrapA(p.yaw - c.yaw);
        if (abs(a) < 2.4) spin = clamp(a, -1, 1) * (Input.touch ? 1.15 : 0.55) * sin(min(abs(a), PI / 2)) * min(1, p.sp / 3);
        c.pitch = damp(c.pitch, 0.13, 0.6, raw);
      }
      if (c.idle > 0.35 && !this.cut && !this.cine && this.mode === 'play') {
        const at = this.drift(),
          by = p.cast.on ? 0 : this.aside(raw, dist, c.pitch, tx, at ? at[0] : n ? near[0].pos : null); // he aims the anchor by where the eye looks
        if (by) spin = clamp(by * 2.2, -1.5, 1.5) * smooth(0.5, 1, c.idle);
        else if (at) {
          const a = wrapA(yawOf(p.pos, at[0]) - c.yaw);
          spin = clamp(spin + sign(a) * max(0, abs(a) - at[1]) * (Input.touch ? 2.6 : 1.7), -3, 3);
        }
      }
      if (c.idle > 0.3 && !this.cut && !this.cine && !p.cast.on) spin = this.beside(raw, near, dist, spin);
      c.spin = damp(c.spin, spin, 7, raw);
      c.yaw += c.spin * raw;
      if (p.climb && !c.hung && abs(wrapA(p.climb.L.yaw - c.yaw)) > 0.6) c.recenter = 0.9; // on a ladder he is seen from behind
      c.hung = !!p.climb;
      if (c.recenter > 0 && p.state !== 'castO') {
        // round behind him: it gathers way, comes to rest, and lets go as soon as the player looks about himself
        const a = wrapA(p.yaw - c.yaw);
        c.recenter = c.idle < 0.02 && abs(I.cx) > 0.004 ? 0 : c.recenter - raw;
        c.sweep = damp(c.sweep || 0, clamp(a * 8, -7, 7), 13, raw);
        c.yaw += c.sweep * raw;
        if (abs(a) < 0.015) c.recenter = 0;
        if (c.recenter <= 0) c.sweep = 0;
      }
    }
    if (p.sp > 5) fov += 0.06;
    // the depth: he stands at the edge of it, or falls into it
    const fall = p.sunk ? 1 : p.aloft ? max(smooth(6, 16, -p.fallV), smooth(3.5, 9, p.drops) * smooth(-1, -5, p.fallV)) : 0,
      edge = p.eave && p.eave.k > 0.01 ? p.eave.k * sat(0.35 + 0.9 * (sin(c.yaw) * p.eave.n[0] + cos(c.yaw) * p.eave.n[1])) : 0,
      [back, ahead] = this.grade(raw, c, p);
    c.fall = damp(c.fall || 0, fall, fall > (c.fall || 0) ? 6 : 3.2, raw);
    c.eave = damp(c.eave || 0, edge, 2.4, raw);
    c.dip = damp(c.dip || 0, 0, 7, raw);
    fov += 0.2 * c.fall + 0.05 * c.eave;
    low += 0.3 * c.fall + 0.16 * c.eave - 0.42 * ahead;
    fov = c.fov = damp(c.fov, fov, 5, raw);
    c.tilt = damp(c.tilt, low, 5, raw);
    // his chest, a little late: he may get ahead of the picture, but not out of it, which with the eye close to him takes less
    const kf = 1 - exp(-(p.state === 'roll' ? 6 : 10) * raw),
      late = min(0.6, 0.5 * tx * max(c.d, 0.7)),
      f = c.f,
      X = lerp(p.pos[0], m[0], 0.5),
      Y = max(p.pos[1] + (port ? 1.42 : 1.5), p.sunk ? 1.1 : -99),
      far = 0.5 + 1.7 * c.fall,
      Z = lerp(p.pos[2], m[2], 0.5);
    c.f = [clamp(lerp(f[0], X, kf), X - late, X + late), clamp(lerp(f[1], Y, kf * (0.6 - 0.25 * c.fall)), Y - 0.5, Y + far), clamp(lerp(f[2], Z, kf), Z - late, Z + late)];
    c.dist = damp(c.dist, dist, 3, raw);
    const up_ = c.pitch + c.climb,
      cp = cos(up_),
      sp = sin(up_),
      dir = [sin(c.yaw) * cp, -sp, cos(c.yaw) * cp],
      rt = [-cos(c.yaw), 0, sin(c.yaw)];
    // less far past him where the eye is close, or where there is a wall beside him
    let by = V.he[lk ? 1 : 0] * tx * max(c.d, 0.8) * cp;
    by = c.hand * min(by, max(0.05, this.room(c.f, rt[0] * c.hand, rt[2] * c.hand, by + 0.3) - 0.3));
    c.side = damp(c.side, by, abs(by) < abs(c.side) ? 8 : 3.4, raw);
    const F = vmad(c.f, rt, c.side),
      dd = max(0.5, this.room(F, -dir[0], -dir[2], c.dist, sp)),
      // how fast it turns, by itself or under a thumb, and where that takes it: it does not wait until it stands against the wall there
      rate = (c.rate = damp(c.rate, clamp(wrapA(c.yaw - (c.was === undefined ? c.yaw : c.was)) / max(raw, 1e-3), -8, 8), 16, raw)),
      soon = c.yaw + rate * 0.12;
    c.was = c.yaw;
    const go = abs(rate) < 0.25 ? dd : max(0.5, min(dd, this.room(F, -sin(soon) * cp, -cos(soon) * cp, c.dist, sp)));
    // too little room behind him: over his head
    let climb = 0;
    if (dd < c.dist * 0.72 && (lk || c.idle > 0.4)) {
      const a = c.pitch + 0.34;
      if (dd < 1.3 || this.room(F, -sin(c.yaw) * cos(a), -cos(c.yaw) * cos(a), c.dist, sin(a)) > dd + (c.climb > 0.05 ? 0 : 0.35)) climb = 0.34;
    }
    // hardly any at all, among cliffs and walls: as high up as it takes to see him whole
    if (dd < 1.9)
      for (let a = 0.4, best = max(dd, 0.9); a < 1.2; a += 0.3) {
        const q = c.pitch + a,
          d = this.room(F, -sin(c.yaw) * cos(q), -cos(c.yaw) * cos(q), 2.8, sin(q));
        if (d > best + 0.35) (best = d), (climb = max(climb, a));
        if (d > 2.3) break;
      }
    // stairs and slopes that rise behind him: over them
    if (back > 0.05) climb = max(climb, min(0.8, back + 0.2 - c.pitch));
    // it looks down over his shoulder at a brink, and after him from above as he falls
    climb = max(climb, 0.42 * c.eave, (0.98 - c.pitch) * c.fall);
    c.climb = damp(c.climb, climb, c.fall > 0.05 ? 9 : climb > c.climb ? 4 : 1.5, raw);
    // It draws in quickly and lets go slowly, both without a jolt. What still stands between the two meanwhile is open (R.way)
    // Land it may not enter even for a moment. What that leaves free to either side counts too, the less the farther it lies from where the eye is, so that
    // it has drawn in before the corner of a cliff comes round to it, and need not jump
    const reach = max(c.d, go), hard = this.bank(F, -dir[0], -dir[2], reach, sp);
    let most = hard;
    if (World.sq && World.sq.size)
      for (const o of EITHER) {
        const a = c.yaw + rate * 0.07 + o;
        most = min(most, this.bank(F, -sin(a) * cp, -cos(a) * cp, reach, sp) + abs(o) * 4.2);
      }
    c.d = spring(c.out, min(go, most), most < c.d - 0.02 ? 20 : go < c.d ? 14 : 3.4, 1, raw);
    if (c.d > hard) {
      c.d = c.out.x = hard;
      c.out.v = min(c.out.v, 0);
    }
    let pos = vmad(F, dir, -c.d);
    this.seat(pos, raw);
    // and wherever it has ended up, it does not lose him out of the foot of the picture
    // Nor his feet, as long as there is nothing over the two of them that would leave the picture for it: `over` is how much of it is empty there
    const flat = max(0.35, dist2(pos, p.pos)),
      deep = Math.atan2(pos[1] - p.pos[1] - 1.05, flat) - fov * 0.36 - up_ - c.tilt,
      // (or whoever lies at his feet, if that one is nearer)
      feet = max(Math.atan2(pos[1] - p.pos[1], flat), lk && dist2(lk.pos, p.pos) < 1.6 ? Math.atan2(pos[1] - lk.core()[1] + 0.12, max(0.35, dist2(pos, lk.core()))) : 0) - fov * 0.47 - up_ - c.tilt,
      over = up_ + c.tilt + fov * 0.5 * (lk ? V.top[0] : 0.5) - max(Math.atan2(p.pos[1] + 1.95 - pos[1], flat), lk ? Math.atan2(c.crown - pos[1], max(0.6, dist2(pos, lk.pos))) : -9);
    c.keep = damp(c.keep || 0, p.sunk || c.fall > 0.3 ? 0 : clamp(max(lk ? min(deep, over + 0.15) : deep, min(feet, over)), 0, 0.9), 12, raw); // (whom he fights comes before his hips)
    if (c.keep < 1e-4) c.keep = 0;
    const lie = up_ + c.tilt + c.keep,
      cl = cos(lie);
    let look = vadd(pos, [sin(c.yaw) * cl * 4, -sin(lie) * 4, cos(c.yaw) * cl * 4]),
      up = [0, 1, 0],
      dof = 0,
      dofd = 5;
    if (c.over > 0.01) {
      pos[1] += 0.75 * c.over;
      look[1] -= 0.35 * c.over;
    }
    if (c.fall > 0.01 || c.eave > 0.01 || c.dip > 0.005) {
      pos[1] += 0.2 * c.eave - 0.55 * c.dip;
      look[1] -= 1.1 * c.dip;
      this.seat(pos, 0);
    }
    // a heavy blow of his has gone in: for a moment the eye goes a little nearer and turns to the place, so that one sees what it does there
    const b = c.push;
    if (b) {
      b.t += raw;
      const w = smooth(0, 0.08, b.t) * (1 - smooth(0.2, 0.55, b.t)) * this.calm;
      if (b.t > 0.6) c.push = null;
      pos = vlerp(pos, b.p, 0.075 * w);
      look = vlerp(look, vmad(pos, vnorm(vsub(b.p, pos)), vdist(pos, look)), 0.16 * w);
    }
    // riposte: swing round to the side for the kill
    if (this.rc) {
      const r = this.rc;
      r.t += dt;
      const w = smooth(0, r.in, r.t) * (1 - smooth(r.d - 0.5, r.d + 0.3, r.t)), // he may already move while the last of it goes by
        y = r.y, // and turn, which is not to swing the eye about
        a = y + r.s * (1.25 - 0.35 * smooth(0, r.d, r.t)),
        h = r.big,
        own = r.f.coup && r.f.vital(), // one that asks for a finish of its own is looked at where that goes in
        to = vlerp(p.pos, own || r.f.pos, h ? 0.55 : 0.42),
        ly = p.pos[1] + (h ? 1.75 : 1.28),
        aim = [to[0], own ? lerp(ly, own[1] + 0.1, 0.4) : ly, to[2]],
        md = (r.md = r.md ? vlerp(r.md, aim, 1 - exp(-10 * raw)) : aim), // eased: the place it is struck in is gone in the very frame in which it dies
        far = r.far * (port ? 1.45 : 1),
        D = (r.D = damp(r.D || far, max(1.5, this.room([md[0], p.pos[1] + 1.3, md[2]], -sin(a), -cos(a), far) - 0.1), 9, raw)),
        q = [md[0] - sin(a) * D, p.pos[1] + (h ? 1.5 : 1.25), md[2] - cos(a) * D];
      q[1] = max(q[1], World.height(q[0], q[2]) + 0.4);
      pos = this.arc(pos, q, w, [p.pos[0], p.pos[1] + 1.4, p.pos[2]], r);
      look = vlerp(look, md, w);
      fov = lerp(fov, h ? 0.82 : 0.74, w);
      dof = w * 0.5;
      dofd = D;
      if (r.t >= r.d + 0.3) this.rc = null;
    }
    if (this.cine) {
      const q = this.cine;
      q.t += raw;
      const s = q.f(q.t, q);
      const w = q.out ? 1 - smooth(q.d - q.out, q.d, q.t) : 1;
      pos = q.about && w < 1 ? this.arc(pos, s.p, w, [p.pos[0], p.pos[1] + 1.4, p.pos[2]], q) : vlerp(pos, s.p, w);
      look = vlerp(look, s.l, w);
      fov = lerp(fov, (s.f || 0.7) * (port ? s.pk || 1.45 : 1), w);
      dof = (s.dof || 0) * w;
      dofd = s.dd || vdist(s.p, s.l);
      if (q.t >= q.d) {
        const e = q.end;
        this.cine = null;
        if (e) e();
      }
    }
    this.trauma = max(0, this.trauma - raw * 1.75);
    const tr = this.trauma * this.trauma,
      st = this.time * 0 + performance.now() * 0.001;
    this.fovK = damp(this.fovK, 0, 9, raw);
    if (tr > 0) {
      const a = 0.11 * tr;
      pos = vadd(pos, [n1(st * 23) * a, n1(st * 27 + 9) * a, n1(st * 21 + 40) * a]);
      look = vadd(look, [n1(st * 25 + 70) * a * 1.6, n1(st * 22 + 31) * a * 1.6, 0]);
      up = vnorm([n1(st * 19 + 5) * 0.05 * tr, 1, 0]);
    }
    if (!this.cine) {
      const b = pos.slice();
      this.unearth(pos, [p.pos[0], p.pos[1] + 1.4, p.pos[2]]);
      if (!this.rc) look = this.onHim(pos, vadd(look, vsub(pos, b)), tv);
    }
    this.veils(pos, raw);
    R.setCamera(pos, look, up, fov - this.fovK, asp);
    R.dof = [dofd, dofd * 0.35, dof, 1];
    R.rad = [0.5, 0.5, this.fovK * 3.2];
    R.ab = (R.q > 1 ? 0.004 : 0) + this.fovK * 0.12 + this.hurtK * 0.02; // colours part at the rim of the picture: a trace of it, and more with a blow
    Snd.listen(pos, c.yaw);
    this.lastCam = { pos, look };
  },
  cineRiposte(f) {
    const p = this.player,
      big = (f.tall || 0) > 0.3,
      far = (f.coup && f.coup.eye) || (big ? 5.4 : 2.9),
      // from the side with room to see it from
      at = vlerp(p.pos, f.pos, 0.42),
      free = s => min(...[1.25, 0.9].map(a => this.room([at[0], p.pos[1] + 1.3, at[2]], -sin(p.yaw + s * a), -cos(p.yaw + s * a), far)));
    // the side the eye is nearer to, so that it need not go far round him
    const near = wrapA(this.cam.yaw - p.yaw);
    let s = abs(near) < 0.12 ? (random() < 0.5 ? 1 : -1) : near > 0 ? 1 : -1;
    if (free(s) < min(far, free(-s))) s = -s;
    // the farther round it has to go, the longer it takes
    const turn = abs(wrapA(p.yaw + s * 1.25 - this.cam.yaw));
    this.rc = { t: 0, d: 1.75, f, s, big, far, y: p.yaw, in: clamp(0.2 + 0.17 * turn, 0.28, 0.62) };
  },
  // the player has seen enough
  skipCine() {
    const c = this.cine;
    if (!c || !c.skip) return;
    this.cine = null;
    if (typeof c.skip === 'function') c.skip();
    if (c.end) c.end();
  },
});
Bus.on('hit', d => {
  if (d.heavy && d.foe && d.p && /^[HU]\d|^RH|^PL/.test(d.move || '') && G.cam && !G.cine && !G.rc) G.cam.push = { t: 0, p: d.p.slice() };
});

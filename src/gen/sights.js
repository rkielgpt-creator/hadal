// ───────────────────────── what is seen of open country from far away, known before any of it is built: giants on its heights and beside its gates, and the lamps along its roads ─────────────────────────
// The ground worker stands them up with their land (wilds.js), the page shows them long before (world/distance.js). Both work them out from the same form.
const GIANT = { apart: 14, rim: 9, from: 5, to: 8 }; // metres between two of them and to the border; how many in a piece of country
Object.assign(Form.prototype, {
  // what a form wants seen (views: { at, to: points in its own space, half: how wide, far }): nothing tall may stand there or hang over it
  seen(x, z) {
    return (this.views || []).some(v => {
      const [a, b] = this.world(...v.at), [c, d] = this.world(...v.to);
      return hypot(x - a, z - b) < v.far && abs(wrapA(atan2(x - a, z - b) - atan2(c - a, d - b))) < v.half;
    });
  },
  // tall things: {e: entry of the region's kit, x, z, y, s, yaw, lean, roll}. They stand where they are seen, on crests and at brinks, and out of everybody's way
  tall(W) {
    const clime = Climes.at(this.M, this.cell), wilds = Climes.over(this.M.id, clime).wilds || {}, want = wilds.giants, K = want && KIT.of(this.M.id, clime), out = [];
    if (!want) return out;
    // the great thing in the middle of a room: it is there before the room is, and is seen from as far as the water lets anybody see
    for (const p of this.places) {
      const q = (Rooms.defs[p.tpl] || {}).sight;
      if (!q || !K.all[q.m]) continue;
      out.push((this.sight = { e: K.all[q.m], x: p.x, z: p.z, y: cm(p.y + (q.y || 0)), s: q.s || 1, yaw: q.front && p.inn ? (p.inn.a === p ? p.inn.ha : wrapA(p.inn.hb + PI)) : this.R.fork(9150).rnd(TAU), lean: 0, roll: 0, k: 99, air: q.air, light: q.light, crown: q.h || 20 }));
    }
    // what the plan itself has set down: { m, at: [x, z] in the form's space, y or none for the land there, s, yaw, lean, roll, sink, air }
    for (const b of this.bones || []) {
      const e = K.all[b.m], [x, z] = this.world(...b.at), y = b.y === undefined ? W.land(x, z) - (b.sink || 0) : b.y;
      if (!e || (!b.hold && (y < -0.6 || this.ways.concat(W.P.passes).some(l => l.d(x, z) < l.w + min(e.r, 2) * b.s + 0.7) || this.places.some(p => p.r && hypot(p.x - x, p.z - z) < p.r + 1)))) continue;
      out.push({ e, x: cm(x), z: cm(z), y: cm(y), s: b.s, yaw: wrapA(b.yaw + this.yaw), lean: b.lean || 0, roll: b.roll || 0, k: 99, air: b.air });
    }
    const kinds = [], had = new Set();
    for (const r in K.role) for (const e of K.role[r]) if (want[e.m] && !had.has(e.m)) had.add(e.m), kinds.push(e);
    for (const m in K.all) if (want[m] && !had.has(m)) had.add(m), kinds.push(K.all[m]);
    if (!kinds.length) return out;
    if (!this.edge) this.edge = Lay.poly(this.L, this.L.cells[this.cell]);
    const R0 = this.R.fork(9100), n = R0.int(GIANT.from, GIANT.to), tracks = this.ways.concat(W.P.passes), cand = [];
    const room = (x, z, r) => {
      if (polyD(this.edge, x, z) > -GIANT.rim) return NaN;
      if (this.seen(x, z)) return NaN;
      for (const p of this.places) if (p.r && hypot(p.x - x, p.z - z) < p.r + r + 1.6) return NaN;
      const y = W.land(x, z);
      if (y < 0.1) return NaN;
      for (let i = 0; i < 4; i++) if (abs(W.land(x + DX8[i * 2] * r, z + DZ8[i * 2] * r) - y) > 0.5 + r * 0.3) return NaN;
      for (const l of tracks) {
        const b = l.bb;
        if (x > b[0] - r && z > b[1] - r && x < b[2] + r && z < b[3] + r && l.d(x, z) < l.w + r + 1.5) return NaN;
      }
      for (const d of this.decks) {
        const o = d.o;
        if (o.t === 'strip') {
          for (let i = 1; i < o.p.length; i++) if (segD(x, z, o.p[i - 1][0], o.p[i - 1][1], o.p[i][0], o.p[i][1]) < o.p[i][3] + r + 1.2) return NaN;
        } else if (hypot(d.mid[0] - x, d.mid[1] - z) < (o.r || hypot(o.w || 1, o.d || 1)) + r + 1.8) return NaN;
      }
      return y;
    };
    // what a floor is built round, from the ground up through its middle
    for (const p of this.places) if (p.trunk && p.r) {
      const e = p.round, y = W.land(p.x, p.z), s = p.trunk_;
      out.push({ e, x: p.x, z: p.z, y: cm(y - 0.2), s, yaw: R0.rnd(TAU), lean: 0, roll: 0 });
    }
    const most = n + out.length;
    for (let k = 0; k < 70; k++) {
      const a = R0.rnd(TAU), d = sqrt(R0.next()) * 54, e = R0.weigh(kinds, e => want[e.m]), s = R0.rnd(...((wilds.scale || {})[e.m] || [1.15, 1.6])), x = this.X + sin(a) * d, z = this.Z + cos(a) * d, r = (e.girth || min(e.r, 2)) * s, y = room(x, z, r);
      if (y !== y) continue;
      // where the land falls away beside it one sees it from below
      let brink = 0;
      for (let i = 0; i < 4; i++) if (W.land(x + DX8[i * 2] * (r + 5), z + DZ8[i * 2] * (r + 5)) < y - 3) brink = 3.5;
      cand.push({ e, x: cm(x), z: cm(z), y, s, yaw: e.yaw === 'sea' ? wrapA((this.M.axis || 0) + 2.6 + R0.rnd(-0.3, 0.3)) : R0.rnd(TAU), lean: R0.rnd(-0.06, 0.06), roll: R0.rnd(-0.06, 0.06), k: y * 0.5 + brink + R0.rnd(0, 6) });
    }
    cand.sort((a, b) => b.k - a.k);
    for (const c of cand) {
      if (out.length >= most) break;
      if (out.some(q => hypot(q.x - c.x, q.z - c.z) < GIANT.apart)) continue;
      c.y = cm(c.y - 0.12 * c.s);
      out.push(c);
    }
    return out;
  },
  // Now and then somebody stands on a high floor over there with a light. Nobody has ever met him: when one comes near the light goes out, and there is no one (world/distance.js)
  watcher(W) {
    const R0 = this.R.fork(9200);
    if (!R0.chance(0.5)) return null;
    const l = [];
    for (const { o } of this.decks) if (o.t === 'strip' && !o.steps && o.p.length > 1) {
      const p = o.p[o.p.length >> 1];
      if (p[2] - W.land(p[0], p[1]) > 4.5) l.push({ x: p[0], z: p[1], y: p[2] });
    }
    return l.length ? R0.pick(l) : null;
  },
  // the lamps beside one of its roads (a Track), as they were meant: {e, x, z, y, s, dir, side, out: it has fallen over, k: a seed of its own}
  lampsOf(l) {
    if (l.lamps) return l.lamps;
    // a road over a border belongs to both sides: whoever asks, its lamps are those of the first
    const clime = Climes.at(this.M, l.tie ? l.tie.a : this.cell), wilds = Climes.over(this.M.id, clime).wilds || {}, lamp = KIT.of(this.M.id, clime).role.lamp || [], every = wilds.lamps === undefined ? 12 : wilds.lamps, out = (l.lamps = []);
    if (!lamp.length || !every || l.mend) return out;
    const step = every * (l.main ? 1 : 2.4), a = l.pts;
    for (let k = 0, t = 3 + (l.seed % 500) / 200; t < l.len - 2; k++) {
      const q = new Chance(gmix(l.seed, 40 + k)), side = q.chance(0.5) ? 1 : -1;
      let i = 1, d = t;
      for (; i < a.length - 1; i++) {
        const s = hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]);
        if (d <= s) break;
        d -= s;
      }
      t += step * q.rnd(0.8, 1.25);
      const p = a[i - 1], b = a[i], s = hypot(b[0] - p[0], b[1] - p[1]) || 1, u = min(1, d / s), dir = [(b[0] - p[0]) / s, (b[1] - p[1]) / s], e = q.pick(lamp), S = q.of(e.s), o = l.w + 0.3 + e.r * S;
      out.push({ e, x: lerp(p[0], b[0], u) + dir[1] * o * side, z: lerp(p[1], b[1], u) - dir[0] * o * side, y: lerp(p[2], b[2], u), s: S, dir, side, out: !!(e.falls && q.chance(e.falls)), main: !!l.main, k: gmix(l.seed, 900 + k) });
    }
    return out;
  },
});

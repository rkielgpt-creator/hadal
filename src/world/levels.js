// ───────────────────────── a world with height: which floor is asked for, and what stops a body there (docs/LEVELS.md) ─────────────────────────
// The land is one sheet (World.land, World.shore). Above it lie plates: flat or sloping convex pieces of bridges, stairs, roofs and galleries,
// made by src/gen/works.js. They are kept in squares of 8 m, and where there are none, nothing is asked but the land.
//   plate  {e: [nx, nz, c, joined]×n outward edges, g: [y0, by x, by z], t thickness, b: box, lo, hi, n: treads, d: its deck}
//   wall   {x0, z0, x1, z1, y0, y1 its foot at both ends, h, r half as thick as it is, d}: rails, parapets, the walls of towers
const STEP = 0.55, // so far above the feet a floor may lie and still be stepped on
  LEDGE = 0.7, // and so far below
  DKS = 8,
  dkKey = (x, z) => (floor(x / DKS) + 4096) * 8192 + floor(z / DKS) + 4096;
// the most that land may rise or fall within q metres and still be walked: a kerb, or a slope of about fifty-five degrees
const steepest = q => max(0.5, 0.06 + 1.38 * q);
let PH = 0; // the height of the plate found last

Object.assign(World, {
  // the ground of a place at x, z: the land, or the great table or the boards that it lies on
  floorOf(n, x, z) {
    return n && n.lift ? this.height(x, z, n.y + 0.6) : this.land(x, z);
  },
  brim: null, // the way that leads off, if a brink has just held somebody back (collide)
  gentle: 0, // no push of a wall may move whoever is in the air by more than this in one step
  ref: 0, // the height of the feet of whoever is moving now; loops that move bodies set it first
  dk: new Map(), // squares with plates and walls in them
  plateAt(x, z, y) {
    const c = this.dk.get(dkKey(x, z));
    if (!c) return null;
    const lim = y + STEP, P = c.plates;
    let best = null, top = -Infinity;
    for (let i = 0; i < P.length; i++) {
      const q = P[i], b = q.b;
      if (x < b[0] || z < b[1] || x > b[2] || z > b[3] || q.lo > lim) continue;
      const h = q.g[0] + q.g[1] * x + q.g[2] * z;
      if (h > lim || h <= top || !dkIn(q.e, x, z)) continue;
      best = q;
      top = h;
    }
    PH = top;
    return best;
  },
  // the floor for somebody whose feet are at y: the highest surface not more than a step above them
  height(x, z, y = this.ref) {
    const g = this.land(x, z);
    return this.dk.size && this.plateAt(x, z, y) && PH > g ? PH : g;
  },
  // for something small that lies or falls at height y: it does not climb a step
  rest(x, z, y) {
    return this.height(x, z, y - 0.3);
  },
  // the same for a foot: on stairs it stands on the treads
  tread(x, z, y = this.ref) {
    const h = this.height(x, z, y), q = this.dk.size ? this.plateAt(x, z, y) : null;
    if (!q || !q.n || PH < h) return h;
    const u = ((PH - q.lo) / (q.hi - q.lo)) * q.n;
    return q.lo + ((q.hi - q.lo) * min(floor(u + 0.5) + 0.5, q.n)) / q.n;
  },
  // and for a leg, which does not reach down over an edge
  sole(x, z, y = this.ref) {
    return max(this.tread(x, z, y), y - 0.5);
  },
  // signed distance to the edge of the floor that somebody at y would stand on here, negative inside
  walk(x, z, y = this.ref) {
    const q = this.dk.size ? this.plateAt(x, z, y) : null;
    if (!q || PH <= this.land(x, z)) return this.shore(x, z);
    const e = q.e;
    let d = -9;
    for (let i = 0; i < e.length; i += 4) if (!e[i + 3]) d = max(d, e[i] * x + e[i + 1] * z - e[i + 2]);
    return d;
  },
  // the deck he stands on, or null
  deck(x, z, y = this.ref) {
    const q = this.dk.size ? this.plateAt(x, z, y) : null;
    return q && PH > this.land(x, z) ? q.d : null;
  },
  // the underside of whatever is overhead; Infinity under the open water
  ceil(x, z, y = this.ref) {
    const c = this.dk.size && this.dk.get(dkKey(x, z));
    let low = Infinity;
    if (c)
      for (const q of c.plates) {
        const b = q.b;
        if (x < b[0] || z < b[1] || x > b[2] || z > b[3]) continue;
        const h = q.g[0] + q.g[1] * x + q.g[2] * z;
        if (h > y + STEP && h - q.t < low && dkIn(q.e, x, z)) low = h - q.t;
      }
    return low;
  },
  // the next floor below the one under y
  under(x, z, y = this.ref) {
    const g = this.land(x, z), q = this.dk.size ? this.plateAt(x, z, y - STEP - 0.6) : null;
    if (q && PH > g) return { y: PH, kind: 'deck', depth: 0, mat: q.d.mat, deck: q.d };
    const void_ = this.gulf(x, z, g);
    return { y: void_ ? DEEP : g, kind: void_ ? 'void' : 'land', depth: max(0, -g), mat: null };
  },
  // black water without a bottom: off every shore, where the land lets go
  gulf(x, z, g = this.land(x, z)) {
    return g < -1.1 && this.shore(x, z) > 0.6;
  },
  // is there anything but level land round here?
  uneven(x, z) {
    if (this.dk.size && this.dk.has(dkKey(x, z))) return true;
    if (!this.realm || !this.sq.size) return false;
    const s = this.sq.get(sqKey(floor(x / 16), floor(z / 16)));
    return !!s && s.k;
  },

  // ───── what stops a body here: walls and rails, the sides of decks, land that rises like a wall, the shore, and brinks unless it may go over
  hold(x, z, r, y, over, H) {
    const c = this.dk.size ? this.dk.get(dkKey(x, z)) : null, x0 = x, z0 = z;
    this.brim = null;
    {
      const f = this.height(x, z, y);
      if (f > y - LEDGE) y = f; // a body lags behind its floor on a slope
    }
    // The shore holds whoever stands on land. In the air (over is 2), or just off a deck, there is none
    const shore = () => {
      const g = this.land(x, z), q = c && this.plateAt(x, z, y);
      if (!(q && PH > g) && !(over && y > g + 1.2 && (over === 2 || this.beside(c, x, z, y)))) [x, z] = this.ashore(x, z, r);
    };
    let left = this.gentle || 0.3; // how far steep land may move it this time: it slides off, it is not flung
    for (let k = 0; k < 3; k++) {
      const x1 = x, z1 = z;
      if (c) [x, z] = this.fend(c, x, z, r, y, H);
      if (!over && c) [x, z] = this.brinks(c, x, z, clamp(r * 0.5, 0.12, 0.42), y);
      shore();
      const u = x, v = z;
      if (left > 1e-3) [x, z] = this.cliffs(x, z, r, y, over, left);
      left -= hypot(x - u, z - v);
      if (abs(x - x1) + abs(z - z1) < 1e-4) break;
    }
    // whatever has closed in on it, it is shown out and not flung out
    const far = hypot(x - x0, z - z0), most = this.gentle || 0.4;
    if (far > most) (x = x0 + ((x - x0) * most) / far), (z = z0 + ((z - z0) * most) / far);
    // between a steep bank and the water, the water has the last word
    if (x !== x0 || z !== z0) shore();
    return [x, z];
  },
  // has it only just left a deck of its own height?
  beside(c, x, z, y) {
    if (c)
      for (const q of c.plates) {
        const b = q.b, m = 0.7;
        if (x < b[0] - m || z < b[1] - m || x > b[2] + m || z > b[3] + m || abs(q.g[0] + q.g[1] * x + q.g[2] * z - y) > LEDGE + 0.3) continue;
        let d = -9;
        for (let i = 0; i < q.e.length; i += 4) d = max(d, q.e[i] * x + q.e[i + 1] * z - q.e[i + 2]);
        if (d < m) return true;
      }
    return false;
  },
  // walls and rails, and the flanks of decks one can neither step on nor pass under
  fend(c, x, z, r, y, H) {
    const W = c.walls, P = c.plates;
    for (let i = 0; i < W.length; i++) {
      const w = W[i];
      if (w.gone) continue;
      const bx = w.x1 - w.x0, bz = w.z1 - w.z0,
        t = sat(((x - w.x0) * bx + (z - w.z0) * bz) / (bx * bx + bz * bz || 1)),
        foot = w.y0 + (w.y1 - w.y0) * t;
      if (y > foot + w.h - 0.15 || y + H < foot) continue;
      const dx = x - w.x0 - bx * t, dz = z - w.z0 - bz * t,
        m = w.r + (w.wall ? r : min(r * 0.6, 0.4)), d = dx * dx + dz * dz;
      if (d < m * m && d > 1e-8) {
        const l = sqrt(d), k = min(m - l, this.gentle || 1) / l;
        x += dx * k;
        z += dz * k;
      }
    }
    const rr = min(r, 0.6);
    for (let i = 0; i < P.length; i++) {
      const q = P[i], g = q.g, b = q.b;
      if (q.hi <= y + STEP || q.lo - q.t >= y + H || x < b[0] - rr || z < b[1] - rr || x > b[2] + rr || z > b[3] + rr) continue;
      const e = q.e, s = hypot(g[1], g[2]);
      let d = -1e9, nx = 0, nz = 0;
      for (let j = 0; j < e.length; j += 4) {
        const v = e[j] * x + e[j + 1] * z - e[j + 2];
        if (v > d) (d = v), (nx = e[j]), (nz = e[j + 1]);
      }
      if (s > 0.02) {
        const h = g[0] + g[1] * x + g[2] * z, a = (y + STEP - h) / s, u = (h - q.t - y - H) / s;
        if (a > d) (d = a), (nx = -g[1] / s), (nz = -g[2] / s);
        if (u > d) (d = u), (nx = g[1] / s), (nz = g[2] / s);
      } else if (g[0] <= y + STEP || g[0] - q.t >= y + H) continue;
      if (d < -0.35) {
        // He has come under it from below, where the ground rises towards it: back the way the ground falls, not out through the side
        const e = 0.3, up = (a, b) => g[0] + g[1] * a + g[2] * b - this.land(a, b), ux = up(x + e, z) - up(x - e, z), uz = up(x, z + e) - up(x, z - e), l = hypot(ux, uz);
        if (l > 0.12) {
          const m = min(((y + H - (g[0] + g[1] * x + g[2] * z - q.t)) * 2 * e) / l, 0.12, this.gentle || 0.12);
          if (m > 0) (x += (ux / l) * m), (z += (uz / l) * m);
          continue;
        }
      }
      if (d < rr) {
        const m = min(rr - d, this.gentle || 0.6, g[0] + g[1] * x + g[2] * z - q.t > y + 0.8 ? 0.12 : 1);
        x += nx * m;
        z += nz * m;
      }
    }
    return [x, z];
  },
  // land that rises too steeply to walk up, and land that falls away
  cliffs(x, z, r, y, over, most = 9) {
    const s = this.sq.get(sqKey(floor(x / 16), floor(z / 16)));
    if (!s || !s.k) return [x, z];
    const rr = clamp(r, 0.3, 1), m = clamp(r * 0.5, 0.15, 0.42), Q = max(rr, m + 0.25), lim = steepest(Q),
      on = !over && this.height(x, z, y) >= y - LEDGE;
    let sx = 0, sz = 0, far = 0;
    for (let i = 0; i < 8; i++) {
      const u = DX8[i] * (i & 1 ? 0.7071 : 1), v = DZ8[i] * (i & 1 ? 0.7071 : 1), h = this.land(x + u * Q, z + v * Q) - y;
      let up = h > lim;
      if (!up && !(on && h < -lim && this.height(x + u * Q, z + v * Q, y) - y < -lim)) continue;
      // how far away it begins: the land that rises, or the end of what he stands on
      const floor_ = d => (up ? this.land(x + u * d, z + v * d) : this.height(x + u * d, z + v * d, y));
      let a = 0, b = Q;
      for (let k = 0; k < 5; k++) {
        const q = (a + b) / 2, e = floor_(q) - y;
        if (up ? e > 0.03 + 1.38 * q : e < -0.03 - 1.38 * q) b = q;
        else a = q;
      }
      // back to where it begins, or, where it curves up from the level, only to where it becomes too steep: any more and he would be put back too far, go in
      // again, and tremble
      const g = max(1, abs(h + y - floor_(Q - 0.08)) / 0.08), k = min((up ? rr : m) - a, (abs(h) - lim) / g + 0.002);
      if (k <= 0) continue;
      if (!up) this.brim = [u, v];
      sx -= u * k;
      sz -= v * k;
      far = max(far, k);
    }
    if (far) {
      // several headings see the same face: no farther than the nearest of them asks for
      const l = hypot(sx, sz), k = min(far, most, l) / (l || 1);
      x += sx * k;
      z += sz * k;
    }
    // he is over the edge already: back up the slope of the land
    if (!over && !on && this.land(x, z) < y - LEDGE) {
      const e = 0.3, gx = this.land(x + e, z) - this.land(x - e, z), gz = this.land(x, z + e) - this.land(x, z - e), l = hypot(gx, gz);
      if (l > 0.1) (x += (gx / l) * 0.2), (z += (gz / l) * 0.2);
    }
    return [x, z];
  },
  // the edges of decks with nothing beyond them, for those who will not go over
  brinks(c, x, z, m, y) {
    const q = this.plateAt(x, z, y);
    if (q && PH >= y - LEDGE) {
      const e = q.e;
      for (let j = 0; j < e.length; j += 4) {
        if (e[j + 3]) continue;
        const d = e[j] * x + e[j + 1] * z - e[j + 2] + m;
        if (d <= 0) continue;
        const k = m - d + 0.3;
        if (this.height(x + e[j] * k, z + e[j + 1] * k, y) >= y - LEDGE) continue;
        this.brim = [e[j], e[j + 1]];
        x -= e[j] * d;
        z -= e[j + 1] * d;
      }
      return [x, z];
    }
    if (this.land(x, z) >= y - LEDGE) return [x, z];
    // he has just stepped off: the nearest place on a floor of his level
    let best = 1.2, nx = 0, nz = 0;
    for (const q of c.plates) {
      const e = q.e, g = q.g;
      let d = -1e9, a = 0, b = 0;
      for (let j = 0; j < e.length; j += 4) {
        const v = e[j] * x + e[j + 1] * z - e[j + 2];
        if (v > d) (d = v), (a = e[j]), (b = e[j + 1]);
      }
      if (d <= 0 || d >= best) continue;
      const h = g[0] + g[1] * (x - a * d) + g[2] * (z - b * d);
      if (h > y + STEP || h < y - LEDGE) continue;
      best = d;
      nx = a;
      nz = b;
    }
    if (!nx && !nz) return [x, z];
    this.brim = [nx, nz];
    return [x - nx * (best + m), z - nz * (best + m)];
  },
  // how far along the way from a to b the first floor, wall or rise of the land bars it, as a share of it; 1 if nothing does. rails: they count as well
  // bare: ask nothing about the land
  through(a, b, rails, bare) {
    let t = 1;
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = hypot(dx, dz);
    if (this.dk.size) {
      const n = Math.ceil(l / 4), seen = (this._seen = this._seen || new Set());
      seen.clear();
      for (let i = 0; i <= n; i++) {
        const k = n ? i / n : 0, c = this.dk.get(dkKey(a[0] + dx * k, a[2] + dz * k));
        if (!c || seen.has(c)) continue;
        seen.add(c);
        for (const q of c.plates) {
          const g = q.g, h0 = a[1] - g[0] - g[1] * a[0] - g[2] * a[2], s = dy - g[1] * dx - g[2] * dz; // height over its surface at the start, and what it gains
          for (const o of [0, q.t]) {
            if (h0 + o > 0 === h0 + o + s > 0 || abs(s) < 1e-6) continue;
            const u = -(h0 + o) / s;
            if (u >= 0 && u < t && dkIn(q.e, a[0] + dx * u, a[2] + dz * u)) t = u;
          }
        }
        for (const w of c.walls) {
          if (w.gone || (!w.wall && !rails)) continue;
          const ex = w.x1 - w.x0, ez = w.z1 - w.z0, D = dx * ez - dz * ex;
          if (abs(D) < 1e-6) continue;
          const u = ((w.x0 - a[0]) * ez - (w.z0 - a[2]) * ex) / D, v = ((w.x0 - a[0]) * dz - (w.z0 - a[2]) * dx) / D;
          if (u < 0 || u >= t || v < 0 || v > 1) continue;
          const y = a[1] + dy * u, f = w.y0 + (w.y1 - w.y0) * v;
          if (y > f && y < f + w.h) t = u;
        }
      }
    }
    if (this.realm && !bare)
      for (let u = 0.7 / (l || 1), was = 0; u < t; u += 0.7 / l) {
        const x = a[0] + dx * u, z = a[2] + dz * u;
        if (this.land(x, z) > a[1] + dy * u + 0.05) {
          t = was;
          break;
        }
        was = u;
      }
    return t;
  },
  // do two bodies whose feet are at p and q belong to different floors, so that neither can reach the other?
  apart(p, q) {
    const dy = abs(p[1] - q[1]);
    if (dy < 1.9) return false;
    if (dy > 7) return true;
    return this.through([p[0], p[1] + 1.1, p[2]], [q[0], q[1] + 1.1, q[2]]) < 1;
  },

  // the wall or rail within r of a point, with the way out of its face
  wallAt(x, y, z, r) {
    const c = this.dk.get(dkKey(x, z));
    if (!c) return null;
    for (const w of c.walls) {
      if (w.gone) continue;
      const bx = w.x1 - w.x0, bz = w.z1 - w.z0, t = sat(((x - w.x0) * bx + (z - w.z0) * bz) / (bx * bx + bz * bz || 1)),
        foot = w.y0 + (w.y1 - w.y0) * t, dx = x - w.x0 - bx * t, dz = z - w.z0 - bz * t, d = hypot(dx, dz);
      if (y > foot - 0.05 && y < foot + w.h && d < w.r + r && d > 1e-6) return { w, n: [dx / d, dz / d], p: [x - dx, y, z - dz] };
    }
    return null;
  },
  // a rail gives way under something heavy that comes from the side n leads to. False if it holds
  snap(w, n, by) {
    if (w.gone || w.wall || w.firm) return false;
    w.gone = true;
    const p = [(w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2 + w.h * 0.6, (w.z0 + w.z1) / 2];
    Bus.emit('rail', { w, p, n, by });
    Snd.play(w.d.mat === 'iron' ? 'gougeMetal' : 'woodSplit', { p, v: 0.8, r: rnd(1, 1.25) });
    FX.dust(p, 6, 0.4);
    this.part(w.d.all, w.part, false);
    if (w.d.node) ((w.d.node.flags = w.d.node.flags || {})['w' + w.id] = 1);
    Chase.forget();
    return true;
  },

  // a piece of the mesh of a node's decks comes or goes
  part(D, i, on) {
    const p = D && D.parts[i], m = p && D.skins && D.skins[p.m];
    if (!p || !m || i === undefined || !p.off === !!on) return;
    p.off = on ? 0 : 1;
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
    const T = m.itype === gl.UNSIGNED_INT ? Uint32Array : Uint16Array;
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, p.r[0] * T.BYTES_PER_ELEMENT, on ? p.ix : new T(p.r[1]));
    if (p.f && p.f[1] && m.ib2) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib2), gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, p.f[0] * T.BYTES_PER_ELEMENT, new T(p.f[1]));
    R.shadowsChanged(0.2);
  },
  // ───── the decks of a node come and go with its ground
  raiseDecks(L) {
    const D = L.r.decks;
    if (!D) return;
    for (const d of D.list) (d.node = L.n), (d.all = D);
    for (const q of D.plates) (q.d = D.list[q.k]), this.file(q, q.b, 'plates');
    D.walls.forEach((w, i) => (w.id = i));
    Climbs.put(L.n, D);
    Collapse.put(L.n, D);
    // rails that had been broken before
    for (const w of D.walls) if (L.n.flags && L.n.flags['w' + w.id]) (w.gone = true), this.part(D, w.part, false);
    for (const w of D.walls) (w.d = D.list[w.k]), this.file(w, [min(w.x0, w.x1), min(w.z0, w.z1), max(w.x0, w.x1), max(w.z0, w.z1)], 'walls');
  },
  file(q, b, list) {
    const m = 1.3;
    q.at = [];
    for (let i = floor((b[0] - m) / DKS); i <= floor((b[2] + m) / DKS); i++)
      for (let j = floor((b[1] - m) / DKS); j <= floor((b[3] + m) / DKS); j++) {
        const k = (i + 4096) * 8192 + j + 4096;
        let c = this.dk.get(k);
        if (!c) this.dk.set(k, (c = { plates: [], walls: [] }));
        c[list].push(q);
        q.at.push(k);
      }
  },
  unfile(q, list) {
    for (const k of q.at || []) {
      const c = this.dk.get(k);
      if (!c) continue;
      c[list] = c[list].filter(o => o !== q);
      if (!c.plates.length && !c.walls.length) this.dk.delete(k);
    }
    q.at = null;
  },
  cutDecks(L) {
    const D = L.r.decks;
    if (!D) return;
    Climbs.take(L.n, D);
    Collapse.take(L.n, D);
    for (const q of D.plates) this.unfile(q, 'plates');
    for (const w of D.walls) this.unfile(w, 'walls');
  },
});
// what a fall of h metres costs, as a share of a full life; 1 and more is death (docs/LEVELS.md). One law for everybody
const FALL = { step: 2, heavy: 4.5, death: 16 },
  fallHarm = h => (h <= FALL.heavy ? 0 : h >= FALL.death ? 9 : pow((h - FALL.heavy) / (FALL.death - FALL.heavy), 1.25));
// How far apart two bodies are for whoever judges it on the flat: a difference in height counts as well, and double where a floor lies between them
const off3 = (a, b) => {
  const d = dist2(a, b), dy = abs(a[1] - b[1]) - 1.9;
  return dy <= 0 ? d : d + dy * (d < 30 && World.through([a[0], a[1] + 1.4, a[2]], [b[0], b[1] + 1.4, b[2]]) < 1 ? 2.4 : 0.7);
};
// inside all edges
const dkIn = (e, x, z) => {
  for (let i = 0; i < e.length; i += 4) if (e[i] * x + e[i + 1] * z > e[i + 2] + 1e-6) return false;
  return true;
};

// ───────────────────────── Wick's chart: what you have lit, engraved ─────────────────────────
// Chart.sheet(data) draws one region as a copperplate sea chart. The lit ground is the land; round it the lines of a coast run out into
// paper nobody has decided yet. Down is up the sheet, because down is the way on. Data as World.chart() gives it (docs/WORLD.md).
const Chart = {
  INK: '#23262a',
  seed: 7,
  // ───── what there is to draw
  data(id) {
    let D = null;
    try {
      D = World.chart && World.chart(id);
    } catch (e) {
      console.error('[chart]', e.stack || e);
    }
    if (D && D.rooms && D.rooms.length) return D;
    return this.shoal();
  },
  // the first level was built by hand and has no rooms: its ground is asked for directly, as far as you have been
  shoal() {
    const far = round(max(this.far || 0, (G.region === 'shoal' || !G.region) && !Shoal.beyond && G.player.pos[2] <= 114 ? G.player.pos[2] : 0)) + 10,
      R0 = [
        ['beacon', 'Where the line comes down', 0, 3],
        ['saint', 'The lamp saints', 0, 26],
        ['fight', '', 1, 38],
        ['bell', 'OCCUPIED', 0, 55],
        ['gate', 'The standing water', 0, 71],
        ['lair', 'Ondrel’s house', 0, 94],
      ].filter(r => r[3] < far);
    return {
      region: 'shoal',
      name: 'The Hanging Sea',
      sub: 'Shoal of the First Fathom',
      bounds: [-13, -7, 13, min(far, 113)],
      walk: (x, z) => max(World.old.walk.call(World, x, z), z - far),
      rooms: R0.map(([kind, name, x, z], i) => ({ id: i, kind, name, x, z, r: 6, seen: true, fathom: 1 + round(z / 13) })),
      ways: [],
      open: far < 108 ? [{ x: World.pathX(far - 1), z: far - 1, yaw: 0, room: 'base', door: round(far) }] : [],
      marks: [
        { x: 0.6, z: 3.5, kind: 'beacon', name: 'The first fathom' },
        { x: -3.9, z: 66, kind: 'beacon', name: 'Under the silent bell' },
      ].filter(m => m.z < far),
    };
  },
  // it carries the portrait of the keeper you have met
  async dress(D) {
    const k = UI.KEEPER[D.region];
    if (k && Plates.has(k[0])) {
      D.plate = await Plates.show(k[0], 300, 400, 1);
      D.keeper = k[1];
    }
    return D;
  },
  // ───── the ground as one field of distances: below 0 is lit ground, above it how far off the dark is
  field(D, floorOnly = false) {
    return runAll(this.raster(D, floorOnly));
  },
  // The sheet and the compass use the same grid. During play this iterator
  // shares the frame budget with streaming instead of holding up a frame.
  *raster(D, floorOnly = false) {
    const c = D.cell || 0.5,
      M = floorOnly ? 3 : 15,
      [x0, z0, x1, z1] = D.bounds,
      gx = x0 - M,
      gz = z0 - M,
      W = Math.ceil((x1 - x0 + 2 * M) / c) + 1,
      H = Math.ceil((z1 - z0 + 2 * M) / c) + 1,
      f = new Float32Array(W * H).fill(M);
    const box = (ax, az, bx, bz, fn) => {
      const i0 = max(0, floor((ax - M - gx) / c)),
        i1 = min(W - 1, Math.ceil((bx + M - gx) / c)),
        j0 = max(0, floor((az - M - gz) / c)),
        j1 = min(H - 1, Math.ceil((bz + M - gz) / c));
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const d = fn(gx + i * c, gz + j * c),
            o = j * W + i;
          if (d < f[o]) f[o] = d;
        }
    };
    if (D.walk) box(...(D.bakedBounds || D.bounds), D.walk);
    for (const r of D.rooms) {
      yield;
      if (r.reach) box(r.cx - r.reach, r.cz - r.reach, r.cx + r.reach, r.cz + r.reach, r.distance);
      else if (r.distance) box(r.x - r.r, r.z - r.r, r.x + r.r, r.z + r.r, r.distance);
      else if (r.outline && r.outline.length > 2) {
        const P = r.outline,
          xs = P.map(p => p[0]),
          zs = P.map(p => p[1]);
        box(min(...xs), min(...zs), max(...xs), max(...zs), (x, z) => polyDist(P, x, z));
      } else if (!D.walk || r.kind === 'way') box(r.x - r.r, r.z - r.r, r.x + r.r, r.z + r.r, (x, z) => hypot(x - r.x, z - r.z) - r.r);
    }
    // A long curving road used to test every segment at every cell of
    // its enclosing rectangle. A segment can only lower distances within
    // its width plus the field margin. Clip each one to that band, also
    // retaining the original outer crop so the engraving stays identical.
    for (const { line, w } of D.ways || []) {
      yield;
      const width = w || 2, band = M + width;
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const [x, z] of line) {
        x0 = min(x0, x); x1 = max(x1, x);
        z0 = min(z0, z); z1 = max(z1, z);
      }
      const left = max(0, floor((x0 - M - gx) / c)), right = min(W - 1, Math.ceil((x1 + M - gx) / c)),
        top = max(0, floor((z0 - M - gz) / c)), bottom = min(H - 1, Math.ceil((z1 + M - gz) / c));
      for (let k = 1; k < line.length; k++) {
        const [ax, az] = line[k-1], [ex, ez] = line[k], bx = ex - ax, bz = ez - az,
          square = bx * bx + bz * bz || 1e-9,
          lo = max(left, floor((min(ax, ex) - band - gx) / c)),
          hi = min(right, Math.ceil((max(ax, ex) + band - gx) / c)),
          first = max(top, floor((min(az, ez) - band - gz) / c)),
          last = min(bottom, Math.ceil((max(az, ez) + band - gz) / c));
        for (let j = first; j <= last; j++) {
          const z = gz + j * c - az, dot = z * bz;
          for (let i = lo, o = j * W + lo; i <= hi; i++, o++) {
            const limit = f[o] + width;
            if (limit <= 0) continue;
            const x = gx + i * c - ax, t = max(0, min(1, (x * bx + dot) / square)),
              dx = x - bx * t, dz = z - bz * t, d2 = dx * dx + dz * dz;
            if (d2 < limit * limit) f[o] = sqrt(d2) - width;
          }
        }
      }
    }
    return { f, W, H, c, gx, gz };
  },
  // Classify a row once for all nine contours. Only visit a square at
  // levels that separate its corners. Keep scan order (even across saddles)
  // so the engraved coastline and its seeded flourishes stay the same.
  *contours(F, alive = () => true, project) {
    const levels = [0, 0.7, 1.55, 2.6, 3.9, 5.5, 7.4, 9.6, 12.2],
      { W, H, f } = F, cells = levels.map(() => []), lines = [];
    let row = new Uint8Array(W), prev = new Uint8Array(W);
    for (let y = 0; y < H; y++) {
      if (y % 32 === 0) {
        yield;
        if (!alive()) return null;
      }
      const base = y * W;
      for (let x = 0; x < W; x++) {
        const v = f[base + x];
        let band = levels.length;
        while (band && v < levels[band - 1]) band--;
        row[x] = band;
        if (!y || !x) continue;
        const a = prev[x - 1], b = prev[x], d = row[x - 1];
        if (a === b && a === d && a === band) continue;
        const end = max(a, b, d, band);
        for (let j = min(a, b, d, band); j < end; j++) cells[j].push(base + x - W - 1);
      }
      const swap = prev;
      prev = row;
      row = swap;
    }
    for (let i = 0; i < levels.length; i++) {
      yield;
      if (!alive()) return null;
      const paths = chartContour(F, levels[i], cells[i]);
      cells[i] = null;
      lines.push(project ? paths.map(P => P.map(([a, b]) => project(a, b))) : paths);
    }
    return lines;
  },
  // ───── the sheet. s: pixels to a metre. Answers { canvas, bare, at(x, z), s, D }: `bare` is the same sheet before the ground was drawn on it.
  // It is made in steps with a breath between them, so the screen never stands still
  async sheet(D, { s = 0, max: most = matchMedia('(pointer:coarse)').matches ? 3.8e6 : 5.4e6, bare = true, alive = () => true } = {}) {
    const F = typeof Work === 'undefined' ? this.field(D) : await Work.add(this.raster(D), 0),
      [x0, z0, x1, z1] = D.bounds,
      rnd = Stuff.rnd(this.seed + (D.name || '').length * 31),
      INK = this.INK;
    if (!alive()) return null;
    // a sheet wants to be nearly 3 to 4 whatever shape the ground has; the spare paper holds the cartouche and the rose
    const gw = x1 - x0,
      gh = z1 - z0;
    let w = max(gw + max(26, gw * 0.12), 62),
      h = max(gh + max(32, gh * 0.15), 80);
    if (w / h < 0.74) w = h * 0.74;
    if (w / h > 1.4) h = w / 1.4;
    s = s || min(15, sqrt(most / (w * h)), 4090 / max(w, h));
    const Wp = round(w * s),
      Hp = round(h * s),
      page = () => {
        const c = document.createElement('canvas');
        c.width = Wp;
        c.height = Hp;
        const g = c.getContext('2d');
        g.lineCap = g.lineJoin = 'round';
        return [c, g];
      },
      u = clamp(min(Wp, Hp) / 1400, 0.62, 1.3), // the size of the pen, for things that do not follow the ground
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2 + 2,
      // ground to paper. Left and right change places because down the line is up the sheet
      X = x => Wp / 2 - (x - cx) * s,
      Y = z => Hp / 2 - (z - cz) * s,
      dist = (px, py) => {
        const i = ((Wp / 2 - px) / s + cx - F.gx) / F.c,
          j = ((Hp / 2 - py) / s + cz - F.gz) / F.c;
        if (i < 0 || j < 0 || i >= F.W - 1 || j >= F.H - 1) return 15;
        return F.f[(j | 0) * F.W + (i | 0)];
      };
    const [C, g] = page(),
      T = { C, g, D, F, X, Y, s, u, Wp, Hp, rnd, INK, dist, m: round(58 * u) },
      rest = () => new Promise(r => setTimeout(r, 0)),
      dress = t => {
        this.sky(t);
        this.frame(t);
        if (spots.rose) this.rose(t, spots.rose);
        if (spots.cart) this.cartouche(t, spots.cart);
        if (spots.face && D.plate) this.face(t, spots.face);
        if (spots.cart) this.wax(t, spots.cart);
      };
    if (!alive()) return null;
    this.paper(T);
    this.names(T);
    // places for the ornaments: wherever the paper is emptiest
    const spots = this.spots(T);
    if (spots.rose) this.winds(T, spots.rose);
    if (spots.beast) this.beast(T, spots.beast);
    await rest();
    let B = null;
    if (bare && alive()) {
      const [b, bg] = page();
      bg.drawImage(C, 0, 0);
      dress({ ...T, g: bg, rnd: Stuff.rnd(11) });
      B = b;
      await rest();
    }
    if (!alive()) return null;
    const jobs = this.contours(F, alive, (a, b) => [X(F.gx + a * F.c), Y(F.gz + b * F.c)]);
    const lines = typeof Work === 'undefined' ? runAll(jobs) : await Work.add(jobs, 0);
    if (!alive() || !lines) return null;
    this.wash(T, lines[0]);
    await rest();
    if (D.country) {
      this.heights(T);
      await rest();
    }
    this.coast(T, lines);
    await rest();
    this.motifs(T, lines[0]);
    await rest();
    this.ways(T);
    this.silt(T);
    this.soundings(T);
    this.rooms(T);
    dress({ ...T, rnd: Stuff.rnd(11) });
    return { canvas: C, bare: B, F, at: (x, z) => [X(x), Y(z)], s, u, D };
  },
  // ───── paper: laid, foxed, folded twice and carried about
  paper({ g, Wp, Hp, u, rnd }) {
    g.fillStyle = g.createPattern(Stuff.canvas('paper'), 'repeat');
    g.save();
    g.scale(1.6 * u, 1.6 * u);
    g.fillRect(0, 0, Wp / (1.6 * u), Hp / (1.6 * u));
    g.restore();
    const r = max(Wp, Hp),
      v = g.createRadialGradient(Wp / 2, Hp / 2, r * 0.28, Wp / 2, Hp / 2, r * 0.74);
    v.addColorStop(0, 'rgba(255,248,225,.20)');
    v.addColorStop(0.6, 'rgba(160,120,66,.06)');
    v.addColorStop(1, 'rgba(84,54,22,.42)');
    g.fillStyle = v;
    g.fillRect(0, 0, Wp, Hp);
    for (let i = 0; i < 46; i++) {
      const x = rnd() * Wp,
        y = rnd() * Hp,
        q = (rnd() ** 3 * 46 + 3) * u,
        b = g.createRadialGradient(x, y, 0, x, y, q);
      b.addColorStop(0, `rgba(122,76,28,${0.05 + rnd() * 0.09})`);
      b.addColorStop(1, 'rgba(122,76,28,0)');
      g.fillStyle = b;
      g.fillRect(x - q, y - q, 2 * q, 2 * q);
    }
    const fold = (a, b, c, d) => {
      for (const [o, col, l] of [
        [0, 'rgba(70,46,20,.20)', 2.2],
        [2, 'rgba(255,250,230,.30)', 1.6],
        [-7, 'rgba(70,46,20,.045)', 14],
      ]) {
        g.strokeStyle = col;
        g.lineWidth = l * u;
        g.beginPath();
        g.moveTo(a + (a === c ? o : 0), b + (b === d ? o : 0));
        g.lineTo(c + (a === c ? o : 0), d + (b === d ? o : 0));
        g.stroke();
      }
    };
    fold(Wp / 2, 0, Wp / 2, Hp);
    fold(0, Hp / 3, Wp, Hp / 3);
    fold(0, (Hp * 2) / 3, Wp, (Hp * 2) / 3);
  },
  // the emptiest places for the rose, the title and the portrait, found on a coarse grid; nothing overlaps
  spots(T) {
    const { Wp, Hp, u, m } = T,
      took = [],
      find = (rw, rh, like) => {
        let best = null,
          bs = -1e9;
        const st = 26 * u;
        for (let y = m + rh + 70 * u; y <= Hp - m - rh - 12 * u; y += st)
          for (let x = m + rw + 12 * u; x <= Wp - m - rw - 12 * u; x += st) {
            if (took.some(t => abs(t[0] - x) < t[2] + rw + 16 * u && abs(t[1] - y) < t[3] + rh + 16 * u)) continue;
            if (T.labels.some(l => l.a < x + rw && l.b > x - rw && abs(l.y - y) < rh + 20 * u)) continue;
            let d = 99,
              sum = 0;
            for (let i = -1; i <= 1; i += 0.5)
              for (let j = -1; j <= 1; j += 0.5) {
                const q = T.dist(x + i * rw, y + j * rh);
                d = min(d, q);
                sum += q;
              }
            const v = min(d, 6) * 3 + sum * 0.05 + like(x / Wp, y / Hp);
            if (v > bs) {
              bs = v;
              best = [x, y, rw, rh, d];
            }
          }
        if (best) took.push(best);
        return best;
      };
    const cart = find(262 * u, 150 * u, (x, y) => (y > 0.5 ? 1.5 : 0) + (x < 0.5 ? 0.6 : 0)),
      rose = find(150 * u, 158 * u, (x, y) => 1 - abs(y - 0.42) * 2 + abs(x - 0.5)),
      face = T.D.plate ? find(128 * u, 182 * u, (x, y) => 1 - abs(y - 0.4)) : null,
      beast = find(235 * u, 112 * u, (x, y) => (y < 0.4 ? 2 : 0));
    return { cart, rose, face: face && face[4] > 0.4 ? face : null, beast: beast && beast[4] > 2.2 ? beast : null };
  },
  // ───── thirty-two winds from the rose, and a second net crossing the first
  winds({ g, Wp, Hp, u, m, rnd }, rose) {
    const nodes = [[rose[0], rose[1], 32]];
    nodes.push([Wp - rose[0], Hp * 0.8 - rose[1] * 0.35 + rnd() * 60, 16], [Wp * 0.5, m, 16]);
    g.save();
    g.beginPath();
    g.rect(m, m, Wp - 2 * m, Hp - 2 * m);
    g.clip();
    for (const [x, y, n] of nodes)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * PI * 2,
          l = Wp + Hp;
        g.strokeStyle = i % 4 === 0 ? 'rgba(38,40,42,.30)' : i % 2 ? 'rgba(134,54,38,.20)' : 'rgba(40,92,84,.24)';
        g.lineWidth = (i % 4 === 0 ? 1 : 0.8) * u;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + sin(a) * l, y + cos(a) * l);
        g.stroke();
      }
    g.restore();
  },
  // ───── colour laid on by hand: lamplight on the lit ground, cold water along the edge
  wash({ g, s, u, Wp, Hp }, L) {
    const land = new Path2D();
    for (const P of L) {
      P.forEach((p, i) => (i ? land.lineTo(p[0], p[1]) : land.moveTo(p[0], p[1])));
      land.closePath();
    }
    const all = new Path2D(land);
    all.rect(0, 0, Wp, Hp);
    g.save();
    g.clip(all, 'evenodd');
    for (const [w, a] of [
      [9, 0.05],
      [6, 0.055],
      [3.4, 0.07],
      [1.5, 0.09],
    ]) {
      g.strokeStyle = `rgba(52,122,116,${a})`;
      g.lineWidth = w * 2 * s * 0.6;
      g.stroke(land);
    }
    g.restore();
    g.save();
    g.clip(land, 'evenodd');
    g.fillStyle = 'rgba(255,240,205,.50)';
    g.fillRect(0, 0, Wp, Hp);
    g.fillStyle = 'rgba(222,150,56,.17)';
    g.fillRect(0, 0, Wp, Hp);
    for (const [w, a] of [
      [4.2, 0.07],
      [2.2, 0.09],
      [0.9, 0.13],
    ]) {
      g.strokeStyle = `rgba(196,118,32,${a})`;
      g.lineWidth = w * 2 * s * 0.55;
      g.stroke(land);
    }
    g.restore();
  },
  // ───── the lie of the land: higher ground is paler, and every cliff is hatched down its face
  heights({ g, D, X, Y, s, u, rnd, INK }) {
    g.fillStyle = INK;
    for (const r of D.rooms) {
      if (!r.relief) continue;
      const E = r.relief(), q = 1.25;
      for (let z = r.cz - r.reach; z < r.cz + r.reach; z += q)
        for (let x = r.cx - r.reach; x < r.cx + r.reach; x += q) {
          if (!r.inside(x, z)) continue;
          const h = E.at(x, z);
          if (!(h > -0.3)) continue;
          const gx = E.at(x + 1, z) - E.at(x - 1, z), gz = E.at(x, z + 1) - E.at(x, z - 1), k = hypot(gx, gz) / 2;
          if (h > 2) {
            g.fillStyle = 'rgba(255,250,232,1)';
            g.globalAlpha = min(0.3, h * 0.016);
            g.fillRect(X(x) - (q * s) / 2, Y(z) - (q * s) / 2, q * s + 0.6, q * s + 0.6);
            g.fillStyle = INK;
          }
          if (!(k > 0.75)) continue;
          // a stroke from the edge down the slope, heavier where it is steeper and where the light does not reach
          const ux = gx / (2 * k), uz = gz / (2 * k), a = X(x + rnd() - 0.5), b = Y(z + rnd() - 0.5), shade = 0.6 + 0.4 * (ux * 0.6 - uz * 0.8), len = min(2.1, 0.7 + k * 0.4) * s, th = (0.55 + min(1.3, k * 0.35)) * (0.7 + shade * 0.6) * u;
          g.globalAlpha = 0.34 + 0.4 * shade;
          g.beginPath();
          g.moveTo(a - uz * th, b + ux * th);
          g.lineTo(a + ux * len, b + uz * len);
          g.lineTo(a + uz * th, b - ux * th);
          g.fill();
        }
    }
    g.globalAlpha = 1;
  },
  // ───── the coast: a heavy line, cliffs hatched outward from it, then the ripples of a shore running out
  coast({ g, s, u, INK, F, rnd, X, Y }, L) {
    const n = Stuff.noise(256, 16, 22, 16, 3, 99),
      wob = (i, k) => (n[(i * 3 + k * 57) & 255] - 0.5) * 1.5 * u;
    g.strokeStyle = INK;
    for (let k = L.length - 1; k > 0; k--) {
      const q = k / (L.length - 1);
      g.globalAlpha = lerp(0.72, 0.16, pow(q, 0.8));
      g.lineWidth = lerp(1.25, 0.65, q) * u;
      g.setLineDash(k < 4 ? [] : [lerp(90, 16, q) * u, lerp(3, 22, q) * u, lerp(40, 6, q) * u, lerp(3, 14, q) * u]);
      for (const P of L[k]) {
        g.beginPath();
        P.forEach((p, i) => (i ? g.lineTo(p[0] + wob(i, k), p[1] + wob(i + 40, k)) : g.moveTo(p[0], p[1])));
        g.stroke();
      }
    }
    g.setLineDash([]);
    g.fillStyle = INK;
    // cliffs
    for (const P of L[0]) {
      let run = 0,
        c = 0;
      for (let i = 1; i < P.length; i++) {
        const [ax, ay] = P[i - 1],
          [bx, by] = P[i],
          l = hypot(bx - ax, by - ay) || 1,
          tx = (bx - ax) / l,
          ty = (by - ay) / l;
        while (run < l) {
          const x = ax + tx * run,
            y = ay + ty * run,
            big = n[(c >> 2) & 255],
            nx = ty,
            ny = -tx, // outward: the lit side is always on the same hand
            shade = 0.5 + 0.5 * (nx * 0.6 + ny * 0.8), // light falls from the upper left: what faces away from it is cut heavier
            len = (4 + max(0, big - 0.36) * 46 + rnd() * 4) * (0.75 + shade * 0.7) * u,
            th = (0.8 + (big - 0.3) * 1.4 + shade * 0.9) * u,
            lean = (rnd() - 0.5) * 0.5;
          g.globalAlpha = 0.86;
          g.beginPath();
          g.moveTo(x - tx * th * 0.6, y - ty * th * 0.6);
          g.lineTo(x + (nx + tx * lean) * len, y + (ny + ty * lean) * len);
          g.lineTo(x + tx * th * 0.6, y + ty * th * 0.6);
          g.fill();
          run += (2.1 + rnd() * 1.5 + max(0, 0.45 - big) * 7) * u;
          c++;
        }
        run -= l;
      }
    }
    g.globalAlpha = 1;
    // grains along the foot of the wall, inside
    for (const P of L[0]) {
      g.globalAlpha = 0.5;
      for (let i = 0; i < P.length; i++) {
        const p = P[i],
          q = P[(i + 1) % P.length],
          l = hypot(q[0] - p[0], q[1] - p[1]) || 1,
          nx = -(q[1] - p[1]) / l,
          ny = (q[0] - p[0]) / l,
          n = 1.6 + (nx * 0.6 + ny * 0.8) * 1.3; // more in the shadow of the wall
        for (let k = 0; k < n * 1.6; k++) {
          const t = rnd(),
            o = pow(rnd(), 1.7) * 1.5 * s + 3 * u,
            z = (0.9 + rnd() * 0.8) * u;
          g.fillRect(p[0] + (q[0] - p[0]) * t + nx * o, p[1] + (q[1] - p[1]) * t + ny * o, z, z);
        }
      }
    }
    for (const [w, a, o] of [
      [2.6, 1, 0],
      [0.8, 0.6, 5.5],
    ]) {
      g.globalAlpha = a;
      g.lineWidth = w * u;
      for (const P of L[0]) {
        g.beginPath();
        P.forEach((p, i) => {
          const q = P[(i + 1) % P.length],
            l = hypot(q[0] - p[0], q[1] - p[1]) || 1,
            nx = -(q[1] - p[1]) / l,
            ny = (q[0] - p[0]) / l;
          const x = p[0] + nx * o * u + wob(i, 1) * 0.6,
            y = p[1] + ny * o * u + wob(i + 9, 1) * 0.6;
          i ? g.lineTo(x, y) : g.moveTo(x, y);
        });
        g.closePath();
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  },
  // ───── the way you walked: small paired marks, left and right
  ways({ g, D, X, Y, u, INK }) {
    g.fillStyle = INK;
    for (const w of D.ways || []) {
      if (w.over) {
        this.bridge(g, w, X, Y, u);
        continue;
      }
      let run = 6 * u,
        side = 1;
      for (let i = 1; i < w.line.length; i++) {
        const ax = X(w.line[i - 1][0]),
          ay = Y(w.line[i - 1][1]),
          bx = X(w.line[i][0]),
          by = Y(w.line[i][1]),
          l = hypot(bx - ax, by - ay) || 1;
        while (run < l) {
          const x = lerp(ax, bx, run / l) + (-(by - ay) / l) * 3.2 * u * side,
            y = lerp(ay, by, run / l) + ((bx - ax) / l) * 3.2 * u * side;
          g.globalAlpha = w.loop ? 0.45 : 0.75;
          g.beginPath();
          g.ellipse(x, y, 2.6 * u, 1.35 * u, atan2(by - ay, bx - ax), 0, 7);
          g.fill();
          run += 11 * u;
          side = -side;
        }
        run -= l;
      }
    }
    g.globalAlpha = 1;
  },
  // a bridge is two lines with boards between them, a stair the same without the lines
  bridge(g, { line, w, over }, X, Y, u) {
    g.save();
    g.strokeStyle = this.INK;
    const P = line.map(p => [X(p[0]), Y(p[1])]), k = max(3.2 * u, w * abs(X(1) - X(0)) * 0.9);
    let run = 0;
    g.lineWidth = 0.9 * u;
    g.globalAlpha = 0.8;
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i], l = hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l;
      g.fillStyle = 'rgba(232,217,180,.9)';
      g.beginPath();
      g.moveTo(ax + nx * k, ay + ny * k);
      g.lineTo(bx + nx * k, by + ny * k);
      g.lineTo(bx - nx * k, by - ny * k);
      g.lineTo(ax - nx * k, ay - ny * k);
      g.fill();
      g.beginPath();
      for (; run < l; run += (over === 'steps' ? 3.2 : 4.6) * u) {
        const x = lerp(ax, bx, run / l), y = lerp(ay, by, run / l);
        g.moveTo(x + nx * k, y + ny * k);
        g.lineTo(x - nx * k, y - ny * k);
      }
      run -= l;
      if (over !== 'steps') for (const q of [-1, 1]) g.moveTo(ax + nx * k * q, ay + ny * k * q), g.lineTo(bx + nx * k * q, by + ny * k * q);
      g.stroke();
    }
    g.restore();
  },
  // ───── where the light has not been: headings that trail off into grains
  silt({ g, D, X, Y, u, s, rnd, INK }) {
    for (const o of D.open || []) {
      const x = X(o.x),
        y = Y(o.z),
        a0 = atan2(-cos(o.yaw), -sin(o.yaw)); // on paper
      g.fillStyle = INK;
      for (let i = 0; i < 420; i++) {
        const r = pow(rnd(), 0.7) * 12 * s,
          a = a0 + (rnd() - 0.5) * 1.5 * (0.5 + r / (12 * s));
        g.globalAlpha = 0.5 * (1 - r / (12.5 * s));
        g.beginPath();
        g.arc(x + cos(a) * r, y + sin(a) * r, (0.5 + rnd() * 0.8) * u, 0, 7);
        g.fill();
      }
      g.globalAlpha = 0.75;
      this.write(g, 'undecided', x + cos(a0) * 8 * s, y + sin(a0) * 8 * s, 21 * u, { align: 'center', italic: 1 });
    }
    g.globalAlpha = 1;
  },
  soundings({ g, D, X, Y, u, s, dist, rnd }) {
    for (const r of D.rooms) {
      if (r.fathom === undefined) continue;
      for (let i = 0, n = 0; i < 26 && n < 3; i++) {
        const a = rnd() * 7,
          q = (0.35 + rnd() * 0.6) * r.r * s,
          x = X(r.x) + cos(a) * q,
          y = Y(r.z) + sin(a) * q;
        if (dist(x, y) > -1.1 || hypot(x - X(r.x), y - Y(r.z)) < 40 * u || (D.marks || []).some(q => hypot(X(q.x) - x, Y(q.z) - y) < 40 * u))
          continue;
        n++;
        g.globalAlpha = 0.66;
        this.write(g, r.fathom + (rnd() < 0.3 ? '½' : ''), x, y, 17 * u, { align: 'center' });
      }
    }
    g.globalAlpha = 1;
  },
  font: (px, italic) =>
    `${italic ? 'italic ' : ''}${px.toFixed(1)}px "Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,"Noto Serif",serif`,
  // text with a breath of clean paper round it
  write(g, t, x, y, px, { align = 'left', italic = 0, col = this.INK, halo = 0, turn = 0 } = {}) {
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.font = this.font(px, italic);
    g.textAlign = align;
    g.textBaseline = 'middle';
    if (halo) {
      g.strokeStyle = 'rgba(226,212,178,.86)';
      g.lineWidth = halo;
      g.strokeText(t, 0, 0);
    }
    g.fillStyle = col;
    g.fillText(t, 0, 0);
    g.restore();
  },
  // our own letters on paper. Answers the width
  letters(g, t, x, y, px, { align = 'center', col = this.INK, halo = 0 } = {}) {
    const k = px / 200,
      ws = t.split(' ').map(w => LET.raw(w)),
      gap = 74,
      W = (ws.reduce((n, w) => n + w.w, 0) + gap * (ws.length - 1)) * k;
    g.save();
    g.translate(x - (align === 'center' ? W / 2 : align === 'right' ? W : 0), y - px / 2);
    g.scale(k, k);
    for (const w of ws) {
      const a = new Path2D(w.big),
        b = new Path2D(w.sml);
      if (halo) {
        g.strokeStyle = 'rgba(226,212,178,.9)';
        g.lineWidth = halo / k;
        g.stroke(a);
        g.stroke(b);
      }
      g.fillStyle = g.strokeStyle = col;
      g.fill(a);
      g.fill(b);
      g.lineWidth = 3.4;
      g.stroke(b);
      g.translate(w.w + gap, 0);
    }
    g.restore();
    return W;
  },
  // ───── names are written from the shore outwards, to whichever side has room; laid out first so nothing is drawn where they stand
  names(T) {
    const { g, D, X, Y, u, dist, Wp, m } = T;
    T.labels = [];
    // what the whole piece of country is called, in larger letters across the middle of it
    for (const t of D.titles || []) {
      const px = 38 * u, x = X(t.x), y = Y(t.z);
      g.font = this.font(px, 1);
      const w = g.measureText(t.t).width;
      T.labels.push({ t: t.t, x, y, px, align: 'center', a: x - w / 2, b: x + w / 2 });
    }
    for (const r of D.rooms) {
      if (r.kind === 'way' || !r.name) continue;
      const x = X(r.x),
        y = Y(r.z),
        px = (/gate|refuge|lair|vista|beacon|bell/.test(r.kind) ? 30 : 25) * u;
      g.font = this.font(px, 1);
      const w = g.measureText(r.name).width;
      // Try a short ladder on both banks before writing across another
      // landmark. A nearby road is less important than a legible name.
      let l, best = Infinity;
      for (const dy of [0, -1, 1, -2, 2, -3, 3]) {
        const ty = y + dy * px * 1.32;
        if (ty < m + 26 * u || ty > T.Hp - m - 22 * u) continue;
        for (const side of [1, -1]) {
          let p = x + side * 36 * u;
          while (dist(p, ty) < 1.6 && abs(p - x) < 132 * u) p += side * 8 * u;
          const a = p - (side < 0 ? w : 0) - 9 * u, b = a + w + 18 * u;
          if (a < m || b > Wp - m) continue;
          if (T.labels.some(q => a < q.b && b > q.a && abs(q.y - ty) < (q.px + px) * 0.64)) continue;
          let penalty = abs(p - x) + abs(ty - y) * 1.6;
          for (const q of [...D.rooms, ...(D.marks || [])]) {
            const xx = X(q.x);
            if (xx > a - 20 * u && xx < b + 20 * u && abs(Y(q.z) - ty) < 35 * u) penalty += 190 * u;
          }
          for (let v = a; v <= b; v += 18 * u) if (dist(v, ty) < 0.25) penalty += 22 * u;
          if (penalty < best) {
            best = penalty;
            l = { t: r.name, x: p, y: ty, px, align: side > 0 ? 'left' : 'right', a, b };
          }
        }
      }
      if (!l) continue;
      T.labels.push(l);
    }
  },
  // ───── what stood along the edge of the light, in little, as old maps have hills and trees
  MOTIF: {
    shoal: [
      'M-15 12Q-20 -14 2 -20M-9 12Q-13 -9 5 -15M4 12Q-2 -7 13 -13M-15 12H-9M-12.500 0H-9.500M-13 5H-10|',
      'M-5 12Q-7 0 -3 -8Q0 -14 3 -8Q7 0 5 12ZM5 -2H10M8 -2V-6|M-2 -8Q0 -5 2 -8M-1 -2V11M2 0V11',
    ],
    parish: [
      'M-17 12Q-16 -9 0 -15Q16 -9 17 12Z|M-15 4Q0 -5 15 4M-12 -3Q0 -11 12 -3M0 -15V-20M-4 12V4H4V12M8 9V-1M11 9V2',
      'M-10 12Q-10 -6 0 -20Q10 -6 10 12Z|M-9 3Q0 -2 9 3M-6 -6Q0 -10 6 -6M-3 12V5H3V12M5 8V0M0 -20V-25M-3 -23H3',
    ],
    kelp: [
      'M0 14Q-6 4 0 -5T1 -24M-6 14Q-11 5 -7 -3T-9 -16M7 14Q12 5 7 -4T10 -18|M0 4Q-7 3 -9 -2M0 -5Q7 -6 8 -11M-1 -13Q-7 -14 -8 -19M-8 3Q-13 2 -14 -2M8 3Q14 2 14 -3M8 -8Q3 -10 3 -14',
    ],
    vents: [
      'M-10 13L-6 -9H6L11 13Z|M-8 5H9M-7 -2H7.500M3 12L2 -8M6 12L4 -8M0 -12Q-5 -16 0 -20T1 -28M4 -12Q9 -16 5 -21',
      'M-7 13L-5 0H5L8 13ZM5 13L8 -4H14L17 13Z|M-6 7H7M7 5H15M11 13L11 -4M0 -3Q-4 -7 0 -11M11 -7Q15 -12 11 -16',
    ],
    ossuary: [
      'M-16 13Q-18 -12 0 -18M-9 13Q-11 -6 3 -12M-1 13Q-3 0 9 -5M7 13Q6 5 14 1|M-14 6L-11 5M-14 -1L-11 -2M-7 7L-5 6',
      'M-6 0Q-12 -2 -10 -8Q-4 -8 -3 -3H3Q4 -8 10 -8Q12 -2 6 0Q12 2 10 8Q4 8 3 3H-3Q-4 8 -10 8Q-12 2 -6 0Z|M-3 -1H3M-3 1H3',
    ],
    unsounded: ['M-13 12V-4L0 -14L13 -4M13 2V12|M-4 12V3H4', 'M-9 12Q-9 -6 0 -13|M4 -11Q9 -5 9 4'],
    bight: ['M-14 4A14 6 0 1 0 14 4A14 6 0 1 0 -14 4M-10 3A10 4 0 1 0 10 3A10 4 0 1 0 -10 3|M-6 2A6 2.200 0 1 0 6 2'],
  },
  motifs(T, L) {
    const { g, D, u, s, rnd, dist, INK, labels, Wp, Hp, m } = T,
      kinds = this.MOTIF[D.motif || D.region] || this.MOTIF.shoal,
      put = [];
    for (const P of L) {
      let run = 20 * u;
      for (let i = 1; i < P.length; i++) {
        const [ax, ay] = P[i - 1],
          [bx, by] = P[i],
          l = hypot(bx - ax, by - ay) || 1;
        run -= l;
        if (run > 0) continue;
        run = (42 + rnd() * 70) * u;
        const o = (2.1 + rnd() * 3.4) * s,
          x = bx + ((by - ay) / l) * o,
          y = by - ((bx - ax) / l) * o,
          d = dist(x, y),
          k = (0.95 + rnd() * 0.55) * u;
        if (d < 1.7 || dist(x, y + 14 * k) < 0.7 || x < m + 30 * u || x > Wp - m - 30 * u || y < m + 90 * u || y > Hp - m - 30 * u) continue;
        if (labels.some(q => x + 20 * u > q.a && x - 20 * u < q.b && abs(q.y - y) < 34 * u)) continue;
        if (put.some(q => hypot(q.x - x, q.y - y) < 34 * u)) continue;
        put.push({ x, y, k, m: kinds[(rnd() * kinds.length) | 0], side: rnd() < 0.5 ? 1 : -1 });
      }
    }
    put.sort((a, b) => a.y - b.y);
    g.strokeStyle = INK;
    for (const q of put) {
      const [a, b] = q.m.split('|');
      g.save();
      g.translate(q.x, q.y);
      g.scale(q.k * 1.25 * q.side, q.k * 1.25);
      const body = new Path2D(a);
      g.fillStyle = 'rgba(228,214,178,.92)';
      g.globalAlpha = 1;
      if (/Z/.test(a)) g.fill(body);
      g.globalAlpha = 0.9;
      g.lineWidth = 1.05;
      g.stroke(body);
      if (b) {
        g.lineWidth = 0.55;
        g.stroke(new Path2D(b));
      }
      // its shadow on the ground, four strokes
      g.lineWidth = 0.5;
      g.globalAlpha = 0.6;
      g.stroke(new Path2D('M9 13H24M11 11.200H21M12 9.600H18'));
      g.restore();
    }
  },
  // ───── the thing that swims in the sea overhead. Drawn from its shadow
  beast({ g, u, INK, rnd }, [x, y, rw]) {
    const L = rw * 0.86,
      side = x < 700 * u ? 1 : -1,
      N = 60,
      sp = t => [(t - 0.5) * 2 * L, sin(t * 3.6 - 0.5) * 22 * u - 10 * u],
      ra = t => (t < 0.32 ? pow(sin((t / 0.32) * 1.35), 0.6) : pow(cos((t - 0.32) * 1.33), 1.55)) * 58 * u + 3 * u,
      P = [];
    for (let i = 0; i <= N; i++) P.push([...sp(i / N), ra(i / N)]);
    g.save();
    g.translate(x, y);
    g.scale(side, 1);
    g.strokeStyle = INK;
    g.globalAlpha = 0.62;
    const nor = i => {
        const a = P[max(0, i - 1)],
          b = P[min(N, i + 1)],
          l = hypot(b[0] - a[0], b[1] - a[1]);
        return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      },
      at = (i, q) => {
        const n = nor(i);
        return [P[i][0] + n[0] * P[i][2] * q, P[i][1] + n[1] * P[i][2] * q];
      };
    g.lineWidth = 1.7 * u;
    for (const q of [-1, 1]) {
      g.beginPath();
      for (let i = 0; i <= N; i++) i ? g.lineTo(...at(i, q)) : g.moveTo(...at(i, q));
      g.stroke();
    }
    // lines round the body: more of them, and longer, on the side away from the light
    g.lineWidth = 0.75 * u;
    for (let i = 5; i < N; i += 0.5) {
      const k = i | 0,
        top = -0.35 + rnd() * 0.3 - (i % 2 ? 0.35 : 0);
      g.beginPath();
      for (let q = top; q <= 1; q += 0.12) {
        const p = at(k, q),
          b = (1 - q * q) * 5 * u + (i - k) * ((2 * L) / N);
        q === top ? g.moveTo(p[0] + b, p[1]) : g.lineTo(p[0] + b, p[1]);
      }
      g.stroke();
    }
    // grooves of the throat, the mouth, the eye
    g.lineWidth = 0.9 * u;
    for (let j = 0; j < 7; j++) {
      g.beginPath();
      for (let i = 2; i < 22; i++) {
        const p = at(i, 0.35 + j * 0.095);
        i === 2 ? g.moveTo(...p) : g.lineTo(...p);
      }
      g.stroke();
    }
    g.lineWidth = 1.5 * u;
    g.beginPath();
    for (let i = 0; i < 17; i++) {
      const p = at(i, 0.12 + sin(i * 0.19) * 0.16);
      i ? g.lineTo(...p) : g.moveTo(...p);
    }
    g.stroke();
    const e = at(17, 0.05);
    g.beginPath();
    g.ellipse(e[0], e[1], 5 * u, 3.4 * u, 0, 0, 7);
    g.stroke();
    g.fillStyle = INK;
    g.beginPath();
    g.arc(e[0], e[1], 1.7 * u, 0, 7);
    g.fill();
    // fins and flukes
    const fin = (pts, hatch) => {
      const q = new Path2D(pts);
      g.fillStyle = 'rgba(226,212,176,.95)';
      g.fill(q);
      g.lineWidth = 1.4 * u;
      g.stroke(q);
      g.lineWidth = 0.65 * u;
      g.stroke(new Path2D(hatch));
    };
    const f = at(22, 0.62),
      t = sp(1),
      n = v => (v * u).toFixed(1),
      M = (a, b) => `${(f[0] + a * u).toFixed(1)} ${(f[1] + b * u).toFixed(1)}`,
      Q = (a, b) => `${(t[0] + a * u).toFixed(1)} ${(t[1] + b * u).toFixed(1)}`;
    fin(
      `M${M(-14, 0)}Q${M(6, 44)} ${M(62, 76)}Q${M(58, 34)} ${M(22, -2)}Z`,
      [0.2, 0.4, 0.6, 0.8].map(k => `M${M(-12 + 32 * k, 3)}Q${M(10 + 30 * k, 36)} ${M(56, 66 - k * 14)}`).join(''),
    );
    fin(
      `M${Q(-8, -3)}Q${Q(14, -20)} ${Q(26, -62)}Q${Q(44, -30)} ${Q(26, 0)}Q${Q(50, 20)} ${Q(40, 58)}Q${Q(20, 24)} ${Q(-8, 5)}Z`,
      [0.25, 0.5, 0.75]
        .map(
          k =>
            `M${Q(2 + 12 * k, -5)}Q${Q(18 + 8 * k, -24)} ${Q(28 + k * 3, -52 + k * 12)}M${Q(2 + 12 * k, 6)}Q${Q(22 + 8 * k, 24)} ${Q(38, 48 - k * 12)}`,
        )
        .join(''),
    );
    // barnacles
    for (let i = 0; i < 26; i++) {
      const p = at(3 + ((rnd() * 22) | 0), -0.75 + rnd() * 0.5);
      g.lineWidth = 0.8 * u;
      g.beginPath();
      g.arc(p[0], p[1], (1 + rnd() * 1.8) * u, 0, 7);
      g.stroke();
    }
    g.restore();
    g.globalAlpha = 0.8;
    this.write(g, 'It has not been measured.', x, y + 104 * u, 20 * u, { align: 'center', italic: 1 });
    g.globalAlpha = 1;
  },
  // ───── a small drawing for what each room was, and the names
  rooms({ g, D, X, Y, u, labels }) {
    const M = D.marks || [];
    for (const r of D.rooms) {
      if (r.kind === 'way' || r.kind === 'spot') continue;
      const x = X(r.x),
        y = Y(r.z);
      if (!M.some(q => hypot(X(q.x) - x, Y(q.z) - y) < 40 * u)) this.sign(g, r.kind, x, y, 26 * u, r);
    }
    for (const q of M) this.sign(g, q.kind, X(q.x), Y(q.z), (q.kind === 'beacon' ? 27 : 20) * u, q);
    for (const l of labels) this.write(g, l.t, l.x, l.y, l.px, { align: l.align, italic: 1, halo: 8 * u });
  },
  // the drawings are made in a space of 24 × 24 round the middle
  SIGN: {
    beacon: 'M-4 9H4M-3 6H3L4 -3H-4ZM-4 -3Q0 -9 4 -3M0 -6V-10M-7 -9L-9 -11M7 -9L9 -11M-9 -3H-12M9 -3H12M0 -11V-13',
    gate: 'M-9 10V-1Q-9 -10 0 -11Q9 -10 9 -1V10M-6 10V0Q-6 -7 0 -8Q6 -7 6 0V10M-9 10H-6M6 10H9M-8 4H-6.200M6.200 4H8M-7.500 -2H-6M6 -2H7.500',
    refuge: 'M-11 4Q0 -9 11 4M-9 2V10H9V2M-2 10V5H2V10M0 -5V-9M0 -9Q1.500 -11 0 -13Q-1.500 -11 0 -9M-6 0H6',
    lair: 'M-9 8Q-12 -4 0 -9Q12 -4 9 8M-4 2Q0 -2 4 2Q0 6 -4 2ZM0 1.500V2.500M-7 -9L-9 -13M0 -10V-14M7 -9L9 -13M-4 -10L-5 -13.500M4 -10L5 -13.500M-9 8Q0 12 9 8',
    vista: 'M0 0L-10 -9M0 0L10 -9M0 0L0 -12M0 0L-6 -11.500M0 0L6 -11.500M-2 2A2.500 2.500 0 1 0 -1.900 2',
    treasure: 'M-9 4Q0 -9 9 4Q0 10 -9 4ZM0 -3V7M-4 -1.500L-3 7M4 -1.500L3 7M-2 1A2 2 0 1 0 -1.900 1',
    quiet: 'M0 -9V9M-4 -6H4M-7 3Q-6 9 0 9Q6 9 7 3M-7 3L-8.500 5.500M7 3L8.500 5.500M0 -9A1.800 1.800 0 1 0 .1 -9',
    fight: 'M-7 -7L7 7M7 -7L-7 7',
    saint: 'M-4 10Q-6 0 -2 -5Q0 -9 2 -5Q6 0 4 10ZM5 0H9M7 0V-3M7 -3Q8 -5 7 -6.500Q6 -5 7 -3M-2 -5Q0 -3 2 -5',
    bell: 'M-9 7Q-6 5 -6 -2Q-6 -9 0 -9Q6 -9 6 -2Q6 5 9 7ZM-2 7Q0 11 2 7M0 -9V-12M-6 1H6',
    npc: 'M0 -4A3 3 0 1 0 .1 -4M-5 9Q-5 1 0 1Q5 1 5 9M0 -10Q1.200 -12 0 -13.500Q-1.200 -12 0 -10',
    sign: 'M-7 -7H7V3H-7ZM0 3V10M-4 -4H4M-4 -1H2',
    page: 'M-7 -10H3L7 -6V10H-7ZM3 -10V-6H7M-4 -3H4M-4 1H4M-4 5H1',
    item: 'M0 -6L4 0L0 6L-4 0Z',
    hook: 'M0 -9V2A4 4 0 1 1 -4 -1M0 -9A1.500 1.500 0 1 0 .1 -9',
    restless: 'M-6 10V-1A6 7.500 0 0 1 6 -1V10L3 7L0 10L-3 7ZM-2.500 -2V0M2.500 -2V0M-10 -6L-8 -5M10 -6L8 -5M0 -13V-11',
    way: '',
  },
  sign(g, kind, x, y, r, o = {}) {
    const d = this.SIGN[kind] !== undefined ? this.SIGN[kind] : this.SIGN.item;
    if (!d) return;
    const p = new Path2D(d),
      k = r / 12;
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    g.strokeStyle = 'rgba(232,219,186,.85)';
    g.lineWidth = 5;
    g.stroke(p);
    if (kind === 'beacon') {
      g.fillStyle = 'rgba(232,160,52,.85)';
      g.fill(new Path2D('M-3 6H3L4 -3H-4Z'));
    }
    g.strokeStyle = this.INK;
    g.globalAlpha = kind === 'fight' ? 0.5 : 1;
    g.lineWidth = 1.15;
    g.stroke(p);
    g.restore();
  },
  // ───── the sea along the top of the sheet, belly down, with boats sailing the underside
  sky({ g, Wp, u, m, rnd, INK }) {
    const y0 = m,
      rows = 5,
      st = 30 * u;
    g.save();
    g.beginPath();
    g.rect(m, m, Wp - 2 * m, 92 * u);
    g.clip();
    g.strokeStyle = INK;
    for (let r = 0; r < rows; r++)
      for (let x = m - st + (r % 2) * st * 0.5; x < Wp; x += st) {
        const y = y0 + r * 10.5 * u,
          a = 1 - r / rows;
        if (rnd() > a * 1.5) continue;
        g.globalAlpha = 0.25 + a * 0.5;
        g.lineWidth = (1.3 - r * 0.14) * u;
        for (let k = 0; k < 3 - (r >> 1); k++) {
          g.beginPath();
          g.moveTo(x + k * 3 * u, y);
          g.quadraticCurveTo(x + st / 2, y + (17 - k * 5) * u, x + st - k * 3 * u, y);
          g.stroke();
        }
      }
    g.restore();
    const n = max(2, round(Wp / (430 * u)));
    for (let i = 0; i < n; i++)
      this.boat(g, m + ((i + 0.25 + rnd() * 0.5) / n) * (Wp - 2 * m), y0 + 13 * u, (0.8 + rnd() * 0.5) * u, rnd() < 0.5 ? 1 : -1);
    g.globalAlpha = 1;
  },
  // a fishing boat, keel in the water above, mast hanging down
  boat(g, x, y, k, side) {
    g.save();
    g.translate(x, y);
    g.scale(k * side, k);
    g.fillStyle = '#ddcda4';
    g.strokeStyle = this.INK;
    g.lineWidth = 1.5;
    g.globalAlpha = 0.95;
    const hull = new Path2D('M-34 16Q-30 -2 -8 -5Q22 -7 38 13Q10 20 -34 16Z');
    g.fill(hull);
    g.stroke(hull);
    g.lineWidth = 0.8;
    g.stroke(new Path2D('M-31 10Q0 13 34 9M-27 5Q0 7 28 4M-20 1Q0 2 20 0M-34 16Q4 22 38 13'));
    g.lineWidth = 1.6;
    g.stroke(new Path2D('M0 18V66M-22 28L16 20M38 13L50 20'));
    const sail = new Path2D('M-20 29Q-12 48 -2 60L1 24ZM3 23Q22 34 46 20Q24 44 4 58Z');
    g.fill(sail);
    g.lineWidth = 1;
    g.stroke(sail);
    g.lineWidth = 0.55;
    g.stroke(
      new Path2D(
        'M-15 31Q-8 46 -2 54M-10 30Q-5 42 -1 48M-5 28Q-3 36 0 42M8 27Q14 34 18 38M14 28Q20 32 25 33M8 33Q10 40 12 46M0 66L-26 17M0 66L30 17',
      ),
    );
    g.restore();
  },
  // ───── the double rule and the graduated edge; the numbers are fathoms
  frame({ g, Wp, Hp, u, m, s, INK }) {
    // what runs past the edge is trimmed
    g.save();
    g.beginPath();
    g.rect(0, 0, Wp, Hp);
    g.rect(m, m, Wp - 2 * m, Hp - 2 * m);
    g.clip('evenodd');
    g.fillStyle = '#d6c69e';
    g.globalAlpha = 0.94;
    g.fillRect(0, 0, Wp, Hp);
    g.globalAlpha = 0.5;
    g.fillStyle = g.createPattern(Stuff.canvas('paper'), 'repeat');
    g.fillRect(0, 0, Wp, Hp);
    g.restore();
    g.strokeStyle = g.fillStyle = INK;
    const box = (o, w) => {
        g.lineWidth = w * u;
        g.strokeRect(o, o, Wp - 2 * o, Hp - 2 * o);
      },
      a = m - 22 * u,
      b = m - 8 * u;
    box(m - 30 * u, 4.5);
    box(a, 1.1);
    box(b, 1.1);
    box(m - 2 * u, 1.8);
    const f = 1.8288 * 5 * s, // five fathoms
      bars = (len, put) => {
        for (let i = 0, p = a; p < len - a - 1; i++, p += f) if (i % 2 === 0) put(p, min(f, len - a - p));
      };
    bars(Wp, (p, l) => (g.fillRect(p, a, l, b - a), g.fillRect(p, Hp - b, l, b - a)));
    bars(Hp, (p, l) => (g.fillRect(a, p, b - a, l), g.fillRect(Wp - b, p, b - a, l)));
    // small sounding-leads at the corners
    for (const [x, y] of [
      [a, a],
      [Wp - a, a],
      [a, Hp - a],
      [Wp - a, Hp - a],
    ]) {
      g.beginPath();
      g.arc(x, y, 12 * u, 0, 7);
      g.fillStyle = '#d9c99f';
      g.fill();
      g.lineWidth = 1.6 * u;
      g.stroke();
      g.beginPath();
      g.arc(x, y, 5 * u, 0, 7);
      g.fillStyle = INK;
      g.fill();
    }
  },
  // ───── the rose. Its points are not north and south but down and home
  rose({ g, u, INK }, [x, y, rw]) {
    const R1 = min(rw, 150 * u) * 0.8;
    g.save();
    g.translate(x, y);
    const b = g.createRadialGradient(0, 0, 0, 0, 0, R1 * 1.25);
    b.addColorStop(0, 'rgba(232,219,186,.96)');
    b.addColorStop(0.8, 'rgba(232,219,186,.75)');
    b.addColorStop(1, 'rgba(232,219,186,0)');
    g.fillStyle = b;
    g.beginPath();
    g.arc(0, 0, R1 * 1.25, 0, 7);
    g.fill();
    g.strokeStyle = INK;
    for (const [r, w] of [
      [1, 1.5],
      [0.955, 0.7],
      [0.86, 0.7],
      [0.4, 0.8],
      [0.36, 0.6],
    ]) {
      g.lineWidth = w * u;
      g.beginPath();
      g.arc(0, 0, R1 * r, 0, 7);
      g.stroke();
    }
    g.lineWidth = 0.8 * u;
    for (let i = 0; i < 128; i++) {
      const a = (i / 128) * PI * 2,
        r0 = i % 4 ? 0.915 : 0.86;
      g.beginPath();
      g.moveTo(sin(a) * R1 * r0, cos(a) * R1 * r0);
      g.lineTo(sin(a) * R1 * 0.955, cos(a) * R1 * 0.955);
      g.stroke();
    }
    const pt = (a, r, w, dark, light) => {
      const s = sin(a),
        c = -cos(a);
      for (const [q, f] of [
        [1, dark],
        [-1, light],
      ]) {
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(s * w * 1.05 + c * w * -q * 0.9, c * w * 1.05 + s * w * q * 0.9);
        g.lineTo(s * r, c * r);
        g.closePath();
        g.fillStyle = f;
        g.fill();
        g.lineWidth = 0.9 * u;
        g.stroke();
      }
    };
    const P = '#e6d8b2';
    for (let i = 0; i < 16; i++) if (i % 2) pt((i / 16) * PI * 2, R1 * 0.6, R1 * 0.09, '#8a4a34', P);
    for (let i = 0; i < 8; i++) if (i % 2) pt((i / 8) * PI * 2, R1 * 0.78, R1 * 0.135, '#33655f', P);
    for (let i = 0; i < 4; i++) pt((i / 4) * PI * 2, R1 * (i ? 0.96 : 1.02), R1 * 0.17, INK, P);
    // the pearl at the heart, the lamp at the head
    const pearl = g.createRadialGradient(-R1 * 0.03, -R1 * 0.03, 0, 0, 0, R1 * 0.09);
    pearl.addColorStop(0, '#fff');
    pearl.addColorStop(0.5, '#e7a848');
    pearl.addColorStop(1, '#7c4312');
    g.fillStyle = pearl;
    g.beginPath();
    g.arc(0, 0, R1 * 0.085, 0, 7);
    g.fill();
    g.lineWidth = 1.2 * u;
    g.stroke();
    this.sign(g, 'beacon', 0, -R1 * 1.2, 24 * u);
    g.restore();
    this.letters(g, 'Down', x, y - R1 * 1.2 - 40 * u, 25 * u, { halo: 6 * u });
    this.letters(g, 'Home', x, y + R1 * 1.17, 25 * u, { halo: 6 * u });
  },
  // ───── the title, on a plate cut like a prow, and the scale beneath it
  cartouche({ g, D, u, s, INK }, [x, y, rw, rh]) {
    const w = rw,
      name = D.name || 'Undecided ground',
      wide = t => t.split(' ').reduce((n, q) => n + LET.raw(q).w + 74, -74) / 200;
    // the name as large as the plate allows, on one line or two
    let rows = [name],
      px = min(58 * u, (w * 1.24) / wide(name));
    if (px < 40 * u && name.includes(' ')) {
      const q = name.split(' ');
      let best = 1e9;
      for (let i = 1; i < q.length; i++) {
        const a = q.slice(0, i).join(' '),
          b = q.slice(i).join(' '),
          l = max(wide(a), wide(b));
        if (l < best) {
          best = l;
          rows = [a, b];
        }
      }
      px = min(46 * u, (w * 1.24) / best);
    }
    const tall = rows.length * px * 1.16 + (D.sub ? 34 * u : 0),
      h = tall / 2 + 30 * u,
      e = 96 * u,
      c = y - rh + h + 12 * u,
      plate = o => {
        const p = new Path2D(),
          W = w - o * 1.25,
          H = h - o,
          E = e - o * 0.4;
        for (const q of [1, -1]) {
          if (q > 0) p.moveTo(-W + E, -H);
          p.lineTo(q * (W - E), -q * H);
          p.bezierCurveTo(q * (W - E * 0.98), -q * H * 0.55, q * (W - E * 0.62), -q * H * 0.18, q * W, 0);
          p.bezierCurveTo(q * (W - E * 0.62), q * H * 0.18, q * (W - E * 0.98), q * H * 0.55, q * (W - E), q * H);
        }
        p.closePath();
        return p;
      };
    g.save();
    g.translate(x, c);
    g.strokeStyle = INK;
    // hung from two rings by a rope
    for (const q of [1, -1]) {
      const a = new Path2D(`M${q * w * 0.52} ${-h}Q${q * w * 0.4} ${-h - 26 * u} ${q * w * 0.12} ${-h - 34 * u}`);
      g.lineWidth = 7 * u;
      g.stroke(a);
      g.strokeStyle = '#d3bd88';
      g.lineWidth = 4.6 * u;
      g.stroke(a);
      g.strokeStyle = INK;
      g.setLineDash([1.4 * u, 4 * u]);
      g.stroke(a);
      g.setLineDash([]);
    }
    g.lineWidth = 3 * u;
    g.beginPath();
    g.arc(0, -h - 36 * u, 13 * u, 0, 7);
    g.stroke();
    // its shadow, hatched
    g.save();
    g.translate(10 * u, 12 * u);
    g.clip(plate(0));
    g.globalAlpha = 0.6;
    g.lineWidth = 0.9 * u;
    for (let i = -w * 2; i < w * 2; i += 4 * u) {
      g.beginPath();
      g.moveTo(i, -h);
      g.lineTo(i - h, h);
      g.stroke();
    }
    g.restore();
    g.fillStyle = '#e6d9b4';
    g.fill(plate(0));
    // a rope for a border
    for (const [lw, col, dash] of [
      [9, INK, 0],
      [6.4, '#d3bd88', 0],
      [6.4, INK, 1],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = lw * u;
      g.setLineDash(dash ? [1.6 * u, 4.8 * u] : []);
      g.stroke(plate(5 * u));
    }
    g.setLineDash([]);
    g.lineWidth = 1.1 * u;
    g.stroke(plate(15 * u));
    g.lineWidth = 0.6 * u;
    g.stroke(plate(19 * u));
    // a pearl in each prow
    for (const q of [1, -1]) {
      g.beginPath();
      g.arc(q * (w - 38 * u), 0, 5 * u, 0, 7);
      g.fillStyle = '#e0a048';
      g.fill();
      g.lineWidth = 1.2 * u;
      g.stroke();
    }
    g.restore();
    const top = c - tall / 2 + px * 0.56;
    rows.forEach((t, i) => this.letters(g, t, x, top + i * px * 1.16, px));
    if (D.sub) {
      g.font = this.font(24 * u, 1);
      const size = 24 * u * min(1, (w * 1.29) / max(1, g.measureText(D.sub).width));
      this.write(g, D.sub, x, top + (rows.length - 1) * px * 1.16 + px * 0.56 + 19 * u, size, { align: 'center', italic: 1 });
    }
    this.write(g, 'Drawn by ear, from what was told.  W.', x, c + h + 27 * u, 19 * u, { align: 'center', italic: 1, halo: 6 * u });
    // scale: so many fathoms
    const f = 1.8288 * s,
      L = [50, 20, 10].find(n => n * f <= w * 1.75) || 10,
      sx = x - (L * f) / 2,
      sy = c + h + 62 * u;
    g.strokeStyle = g.fillStyle = INK;
    g.lineWidth = 1 * u;
    g.strokeRect(sx, sy, L * f, 7 * u);
    for (let i = 0; i < 5; i += 2) g.fillRect(sx + (i * L * f) / 5, sy, (L / 5) * f, 7 * u);
    for (const i of [0, L / 2, L])
      this.write(g, i + (i === L ? ' fathoms' : ''), sx + i * f, sy + 19 * u, 17 * u, { align: 'center', italic: 1, halo: 4 * u });
  },
  // ───── the keeper of this place, once you have met: a portrait in an oval
  face({ g, D, u, INK }, [x, y, rw, rh]) {
    const a = rw * 0.8,
      b = rh * 0.8;
    g.save();
    g.translate(x, y - 14 * u);
    g.fillStyle = '#e3d5ae';
    g.beginPath();
    g.ellipse(0, 0, a, b, 0, 0, 7);
    g.fill();
    g.save();
    g.clip();
    g.drawImage(D.plate, -a, -b, a * 2, b * 2);
    g.restore();
    g.strokeStyle = INK;
    for (const [o, w, col, dash] of [
      [5, 9, INK, 0],
      [5, 6.4, '#d3bd88', 0],
      [5, 6.4, INK, 1],
      [-6, 1, INK, 0],
      [14, 1, INK, 0],
    ]) {
      g.strokeStyle = col;
      g.lineWidth = w * u;
      g.setLineDash(dash ? [1.6 * u, 4.6 * u] : []);
      g.beginPath();
      g.ellipse(0, 0, a + o * u, b + o * u, 0, 0, 7);
      g.stroke();
    }
    g.setLineDash([]);
    g.restore();
    if (D.keeper) this.letters(g, D.keeper, x, y + b + 18 * u, 27 * u, { halo: 6 * u });
  },
  // he leans over his work with a candle growing out of his brow
  wax({ g, u, rnd, Wp, Hp }, [x, y]) {
    for (let i = 0; i < 9; i++) {
      const a = rnd() * 7,
        q = (90 + rnd() * 250) * u,
        r = (4 + rnd() * 8) * u,
        X = clamp(x + cos(a) * q, 40, Wp - 40),
        Y = clamp(y + sin(a) * q, 40, Hp - 40);
      if (abs(X - x) < 230 * u && abs(Y - y) < 120 * u) continue; // never on the writing
      const s = g.createRadialGradient(X + r * 0.3, Y + r * 0.45, r * 0.6, X, Y, r * 1.5);
      s.addColorStop(0, 'rgba(60,36,12,.34)');
      s.addColorStop(1, 'rgba(60,36,12,0)');
      g.fillStyle = s;
      g.fillRect(X - 2 * r, Y - 2 * r, 4 * r, 4 * r);
      const f = g.createRadialGradient(X - r * 0.3, Y - r * 0.35, 0, X, Y, r);
      f.addColorStop(0, 'rgba(255,250,232,.95)');
      f.addColorStop(0.35, 'rgba(240,222,182,.85)');
      f.addColorStop(0.9, 'rgba(206,176,120,.75)');
      f.addColorStop(1, 'rgba(150,112,60,.55)');
      g.fillStyle = f;
      g.beginPath();
      g.ellipse(X, Y, r, r * (0.8 + rnd() * 0.25), rnd() * 3, 0, 7);
      g.fill();
    }
  },
};
// distance to a closed outline, negative inside
function polyDist(P, x, z) {
  let d = 1e9,
    inside = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const ax = P[i][0],
      az = P[i][1],
      bx = P[j][0] - ax,
      bz = P[j][1] - az,
      px = x - ax,
      pz = z - az,
      t = Math.max(0, Math.min(1, (px * bx + pz * bz) / (bx * bx + bz * bz || 1e-9))),
      dx = px - bx * t,
      dz = pz - bz * t,
      q = dx * dx + dz * dz;
    if (q < d) d = q;
    if (az > z !== P[j][1] > z && x < (bx * (z - az)) / (P[j][1] - az) + ax) inside = !inside;
  }
  d = Math.sqrt(d);
  return inside ? -d : d;
}
// marching squares: every line along which the field has this value, joined up, rounded once. The low side is always on the same hand
function chartContour({ f, W, H }, v, cells) {
  const next = new Map(),
    pt = new Map(),
    N = W * H,
    E = (e, x, y, a, b, h) => {
      if (!pt.has(e)) {
        const t = (v - a) / (b - a);
        pt.set(e, h ? [x + t, y] : [x, y + t]);
      }
      return e;
    };
  for (const i of cells) {
    const x = i % W, y = (i - x) / W,
      a = f[i],
      b = f[i + 1],
      c = f[i + W + 1],
      d = f[i + W],
      k = (a < v ? 1 : 0) | (b < v ? 2 : 0) | (c < v ? 4 : 0) | (d < v ? 8 : 0);
    if (k === 0 || k === 15) continue;
    const T = () => E(i, x, y, a, b, 1),
      R = () => E(N + i + 1, x + 1, y, b, c, 0),
      B = () => E(i + W, x, y + 1, d, c, 1),
      L = () => E(N + i, x, y, a, d, 0),
      go = (p, q) => next.set(p, q);
    if (k === 1) go(T(), L());
    else if (k === 2) go(R(), T());
    else if (k === 3) go(R(), L());
    else if (k === 4) go(B(), R());
    else if (k === 5) (go(T(), L()), go(B(), R()));
    else if (k === 6) go(B(), T());
    else if (k === 7) go(B(), L());
    else if (k === 8) go(L(), B());
    else if (k === 9) go(T(), B());
    else if (k === 10) (go(R(), T()), go(L(), B()));
    else if (k === 11) go(R(), B());
    else if (k === 12) go(L(), R());
    else if (k === 13) go(T(), R());
    else if (k === 14) go(L(), T());
  }
  const out = [];
  while (next.size) {
    const s = next.keys().next().value,
      P = [];
    let e = s;
    while (e !== undefined && next.has(e)) {
      P.push(pt.get(e));
      const n = next.get(e);
      next.delete(e);
      e = n;
    }
    if (P.length < 6) continue;
    const Q = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length];
      Q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    out.push(Q);
  }
  return out;
}

// ───────────────────────── looking at it: one finger moves it, two bring it closer, and new ground inks itself in ─────────────────────────
Object.assign(UI, {
  async chart(region) {
    if (Layer.top && Layer.top.el.classList.contains('charted')) return;
    const quiet = !App.paused;
    if (quiet) {
      App.paused = true;
      Input.let();
    }
    const D = await Chart.dress(Chart.data(region)),
      e = document.createElement('section'),
      B = this.Bk || (this.Bk = {}),
      drawn = (B.drawn = B.drawn || {});
    e.className = 'scr charted';
    e.setAttribute('role', 'dialog');
    e.setAttribute('aria-label', 'The chart');
    e.innerHTML = `<canvas tabindex="0" aria-label="${esc(D.name)}, as far as you have lit it. Press to choose a place."></canvas><button class="setcourse" hidden aria-label="Clear course"><span></span>${ico('close')}</button><p class="wait">Wick is drawing</p><footer><button class="back">${ico('back')}<span>Back</span></button><span class="tools"><button class="sq places">${ico('whole')}<span>Places</span></button><button class="sq near">${ico('flare')}<span>Here</span></button><button class="sq all">${ico('chart')}<span>All of it</span></button><button class="sq keep">${ico('copy')}<span>Save image</span></button></span></footer>`;
    let alive = true,
      S = null, watcher, tap;
    const shut = () => {
      alive = false;
      watcher?.disconnect();
      clearTimeout(tap);
      Layer.close(e);
      if (quiet) {
        App.paused = false;
        App.last = performance.now();
      }
    };
    const V = e.querySelector('canvas'),
      g = V.getContext('2d', { alpha: false });
    e.querySelector('.back').addEventListener('click', () => {
      this.tick('back');
      shut();
    });
    const list = e.querySelector('.places');
    const away = !!region && region !== G.region; // the chart of another region: nobody walks there from here
    list.hidden = away;
    e.querySelector('.near').hidden = away;
    this.waters(e, D, shut);
    Snd.play('page', { v: 0.7 });
    Layer.open(e, { back: shut, focus: 'canvas' });
    const count = D.rooms.length + (D.marks || []).length + (D.plate ? 1 : 0),
      key = [D.region, D.name, D.stamp, count, D.rooms.reduce((n, r) => n + r.x * 3 + r.z, 0) | 0].join();
    if (Chart.last && Chart.last.key === key) S = Chart.last.S;
    else {
      Chart.last = null;
      await new Promise(r => setTimeout(r, 340)); // let the screen arrive first
      if (!alive) return;
      S = await Chart.sheet(D, { alive: () => alive });
      if (!S || !alive) return;
      Chart.last = { key, S };
    }
    e.classList.add('ready');
    // ── where the eye is: a place on the sheet and how close
    const dpr = min(devicePixelRatio || 1, 2.5, sqrt(4e6 / max(1, Stage.w * Stage.h)));
    let vw = 1,
      vh = 1,
      foot = 0;
    const lamps = this.lamps(S, D),
      home = away && (lamps.L.find(l => l.id === G.home) || lamps.L[0]),
      sc = S.canvas,
      here = home ? home.at : away ? [sc.width / 2, sc.height / 2] : S.at(G.player.pos[0], G.player.pos[2]),
      eye = { x: here[0], y: here[1], k: 1, to: null };
    const fit = () => {
        const q = [e.clientWidth, e.clientHeight];
        vw = q[0];
        vh = q[1];
        foot = e.querySelector('footer').offsetHeight;
        V.width = round(vw * dpr);
        V.height = round(vh * dpr);
        whole = min((vw - 16) / sc.width, (vh - foot - 16) / sc.height);
        close = max(whole * 1.6, 0.56 / S.u);
      },
      clampEye = o => {
        o.k = clamp(o.k, whole * 0.96, 1.7 / S.u);
        const hw = vw / 2 / o.k,
          hh = (vh - foot) / 2 / o.k;
        o.x = hw * 2 >= sc.width ? sc.width / 2 : clamp(o.x, hw - 24 / o.k, sc.width - hw + 24 / o.k);
        o.y = hh * 2 >= sc.height ? sc.height / 2 : clamp(o.y, hh - 24 / o.k, sc.height - hh + 24 / o.k);
        return o;
      };
    let whole = 1,
      close = 1;
    fit();
    eye.k = close;
    // the two nearest of his other lights are in the picture from the start, unless they are too far off for that
    for (const [x, y] of lamps.L.map(l => [abs(l.at[0] - here[0]), abs(l.at[1] - here[1])]).filter(d => hypot(...d) > 40 * S.u).sort((a, b) => hypot(...a) - hypot(...b)).slice(0, 2))
      eye.k = min(eye.k, max(whole, close * 0.42, min((vw / 2 - 48) / max(x, 1), ((vh - foot) / 2 - 58) / max(y, 1))));
    clampEye(eye);
    // ── what is new since you last looked is drawn in front of you, in the order you lit it
    const was = drawn[D.region] || 0,
      fresh = D.rooms.slice(was).filter(r => r.kind !== 'way'),
      T0 = performance.now(),
      calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      ink = calm || !S.bare ? 0 : fresh.length ? min(7, 1.6 + fresh.length * 0.8) : 0.9,
      mask = document.createElement('canvas');
    drawn[D.region] = D.rooms.length;
    const mg = mask.getContext('2d');
    const paint = t => {
      if (!alive) return;
      requestAnimationFrame(paint);
      if (Layer.top?.el !== e) return;
      if (!eye.to && !eye.v && t - T0 > ink * 1000 + 100 && paint.last && t - paint.last < 50) return;
      paint.last = t;
      const age = (t - T0) / 1000,
        inking = age < ink;
      if (eye.to) {
        const q = 1 - exp(-0.13);
        for (const k of ['x', 'y', 'k']) eye[k] += (eye.to[k] - eye[k]) * q;
        if (abs(eye.to.k - eye.k) < 0.002 && hypot(eye.to.x - eye.x, eye.to.y - eye.y) < 0.6) eye.to = null;
      } else if (eye.v) {
        eye.x += eye.v[0];
        eye.y += eye.v[1];
        eye.v = hypot(...eye.v) > 0.2 ? eye.v.map(q => q * 0.93) : null;
        clampEye(eye);
      }
      const K = eye.k * dpr,
        ox = V.width / 2 - eye.x * K,
        oy = ((vh - foot) / 2) * dpr - eye.y * K;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#0a1113';
      g.fillRect(0, 0, V.width, V.height);
      g.imageSmoothingQuality = 'high';
      g.setTransform(K, 0, 0, K, ox, oy);
      g.shadowColor = '#000';
      if (inking) {
        g.drawImage(S.bare, 0, 0);
        if (mask.width !== V.width >> 2 || mask.height !== V.height >> 2) {
          mask.width = V.width >> 2;
          mask.height = V.height >> 2;
        }
        // light runs along the ways; ink follows it
        mg.setTransform(1, 0, 0, 1, 0, 0);
        mg.clearRect(0, 0, mask.width, mask.height);
        mg.setTransform(K / 4, 0, 0, K / 4, ox / 4, oy / 4);
        const blob = (x, y, r, a) => {
          if (r <= 1) return;
          const q = mg.createRadialGradient(x, y, r * 0.55, x, y, r);
          q.addColorStop(0, `rgba(0,0,0,${a})`);
          q.addColorStop(1, 'rgba(0,0,0,0)');
          mg.fillStyle = q;
          mg.fillRect(x - r, y - r, r * 2, r * 2);
        };
        if (!fresh.length) blob(here[0], here[1], smooth(0, 1, age / ink) * hypot(sc.width, sc.height) * 1.3, 1);
        else {
          if (was) for (const r of D.rooms.slice(0, was)) blob(...S.at(r.x, r.z), (r.r + 26) * S.s, 1);
          fresh.forEach((r, i) => blob(...S.at(r.x, r.z), smooth(0, 1, (age - 0.25 - i * ((ink - 1.6) / fresh.length)) / 1.3) * (r.r + 30) * S.s, 1));
        }
        // the inked sheet, seen only through the mask
        if (!paint.full) {
          paint.full = document.createElement('canvas');
        }
        const f = paint.full;
        if (f.width !== V.width || f.height !== V.height) {
          f.width = V.width;
          f.height = V.height;
        }
        const fg = f.getContext('2d');
        fg.setTransform(1, 0, 0, 1, 0, 0);
        fg.globalCompositeOperation = 'copy';
        fg.imageSmoothingQuality = 'high';
        fg.drawImage(mask, 0, 0, f.width, f.height);
        fg.globalCompositeOperation = 'source-in';
        fg.setTransform(K, 0, 0, K, ox, oy);
        fg.drawImage(sc, 0, 0);
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(f, 0, 0);
        g.setTransform(K, 0, 0, K, ox, oy);
      } else {
        g.drawImage(sc, 0, 0);
        if (S.bare) S.bare = paint.full = null;
      }
      course?.paint(g, eye.k);
      const mid = Input.dev === 'touch' ? null : [eye.x, eye.y];
      if (!inking || !S.bare) lamps.place(K, ox, oy, dpr, mid), lamps.paint(g, eye.k, t, mid, lamps.L.length < 5 || eye.k > whole * 1.3);
      g.setTransform(K, 0, 0, K, ox, oy);
      // you are here
      if (!region || region === G.region) {
        const p = 0.5 + 0.5 * sin(t * 0.0024),
          r = 15 / eye.k,
          q = g.createRadialGradient(here[0], here[1], 0, here[0], here[1], r * 3.2);
        q.addColorStop(0, 'rgba(255,196,96,.85)');
        q.addColorStop(0.35, `rgba(243,160,70,${0.34 + p * 0.12})`);
        q.addColorStop(1, 'rgba(243,160,70,0)');
        g.fillStyle = q;
        g.fillRect(here[0] - r * 3.2, here[1] - r * 3.2, r * 6.4, r * 6.4);
        g.strokeStyle = `rgba(122,38,24,${0.85 - p * 0.6})`;
        g.lineWidth = 1.6 / eye.k;
        g.beginPath();
        g.arc(here[0], here[1], r * (0.7 + p * 0.9), 0, 7);
        g.stroke();
        g.fillStyle = '#7a2618';
        g.beginPath();
        const a = -(G.player.yaw || 0) - PI / 2; // heading on paper
        g.save();
        g.translate(here[0], here[1]);
        g.rotate(a);
        g.moveTo(r * 0.62, 0);
        g.lineTo(-r * 0.42, r * 0.42);
        g.lineTo(-r * 0.2, 0);
        g.lineTo(-r * 0.42, -r * 0.42);
        g.closePath();
        g.fill();
        g.restore();
      }
    };
    requestAnimationFrame(paint);
    // ── hands
    const P = new Map();
    let last = null, touch = null;
    const go = to => (eye.to = clampEye({ x: eye.x, y: eye.y, k: eye.k, ...to })),
      point = ev => {
        const [x, y] = Stage.pt(ev),
          b = V.getBoundingClientRect(),
          o = Stage.r ? [b.top, Stage.W - b.right] : [b.left, b.top];
        return [x - o[0], y - o[1]];
      },
      about = (x, y, k) => {
        // keeps what is under the fingers under the fingers
        const px = eye.x + (x - vw / 2) / eye.k,
          py = eye.y + (y - (vh - foot) / 2) / eye.k;
        eye.k = clamp(k, whole * 0.96, 1.7 / S.u);
        eye.x = px - (x - vw / 2) / eye.k;
        eye.y = py - (y - (vh - foot) / 2) / eye.k;
        clampEye(eye);
      };
    const course = list.hidden ? null : this.course(e, S, D, here, ([x, y]) => {
      eye.v = null;
      const k = max(whole, min(close, (vw - 80) / max(1, abs(x - here[0])), (vh - foot - 140) / max(1, abs(y - here[1]))));
      go({ x: (x + here[0]) / 2, y: (y + here[1]) / 2 - 30 / k, k });
    }, shut),
      light = l => (this.tick(), this.leap(l.id, shut, course && (() => course.to(l.id))));
    V.addEventListener('pointerdown', ev => {
      clearTimeout(tap);
      touch = null;
      P.set(ev.pointerId, point(ev));
      eye.to = eye.v = null;
      try {
        V.setPointerCapture(ev.pointerId);
      } catch (x) {}
      const t = performance.now(),
        q = point(ev);
      if (P.size > 1) last = null;
      if (P.size === 1) {
        if (last && t - last.t < 320 && hypot(q[0] - last.p[0], q[1] - last.p[1]) < 30) {
          const k = eye.k > close * 0.9 ? whole : close;
          go({ x: eye.x + (q[0] - vw / 2) / eye.k, y: eye.y + (q[1] - (vh - foot) / 2) / eye.k, k });
          last = null;
        } else touch = last = { t, p: q };
      }
    });
    V.addEventListener('pointermove', ev => {
      if (!P.has(ev.pointerId)) return;
      const a = P.get(ev.pointerId),
        b = point(ev);
      if (touch && hypot(b[0] - touch.p[0], b[1] - touch.p[1]) > 7) touch = last = null;
      if (P.size === 1) {
        const d = [(a[0] - b[0]) / eye.k, (a[1] - b[1]) / eye.k];
        if (!eye.to) {
          eye.x += d[0];
          eye.y += d[1];
          eye.w = d;
          clampEye(eye);
        }
      } else {
        const o = [...P].find(([id]) => id !== ev.pointerId)[1],
          l0 = hypot(a[0] - o[0], a[1] - o[1]) || 1,
          l1 = hypot(b[0] - o[0], b[1] - o[1]) || 1;
        about((b[0] + o[0]) / 2, (b[1] + o[1]) / 2, (eye.k * l1) / l0);
        eye.x -= (b[0] - a[0]) / 2 / eye.k;
        eye.y -= (b[1] - a[1]) / 2 / eye.k;
      }
      P.set(ev.pointerId, b);
    });
    const up = ev => {
      if (touch && ev.type === 'pointerup' && P.size === 1) {
        const [x, y] = touch.p, k = eye.k, u = eye.x + (x - vw / 2) / k, v = eye.y + (y - (vh - foot) / 2) / k;
        const l = lamps.near(u, v, k, 30);
        if (l) (last = null), light(l);
        else if (course) tap = setTimeout(() => { if (alive && Layer.top?.el === e) course.tap(u, v, k); }, 320);
        eye.w = null;
      }
      touch = null;
      if (P.delete(ev.pointerId) && !P.size && eye.w && !eye.to) eye.v = eye.w;
      eye.w = null;
    };
    V.addEventListener('pointerup', up);
    V.addEventListener('pointercancel', up);
    V.addEventListener(
      'wheel',
      ev => {
        ev.preventDefault();
        eye.to = null;
        about(...point(ev), eye.k * exp(-ev.deltaY * 0.0016));
      },
      { passive: false },
    );
    // keys and pad: arrows move the sheet while it is held
    V.steer = (dx, dy) => {
      go({ x: (eye.to || eye).x + (dx * vw * 0.24) / eye.k, y: (eye.to || eye).y + (dy * vh * 0.24) / eye.k });
      return true;
    };
    V.addEventListener('click', ev => {
      if (ev.detail !== 0) return;
      const l = lamps.near(eye.x, eye.y, eye.k, 90);
      l ? light(l) : course ? list.click() : go({ k: eye.k > close * 0.9 ? whole : close });
    });
    e.querySelector('.near').addEventListener('click', () => {
      this.tick();
      go({ x: here[0], y: here[1], k: close });
    });
    e.querySelector('.all').addEventListener('click', () => {
      this.tick();
      go({ x: sc.width / 2, y: sc.height / 2, k: whole });
    });
    e.querySelector('.keep').addEventListener('click', () => {
      this.tick();
      this.handOut(
        () =>
          new Promise(r =>
            sc.toBlob(
              b => r(new File([b], `Hadal - chart of ${D.name}.jpg`.replace(/[^\p{L}\p{N} .'-]/gu, ''), { type: 'image/jpeg' })),
              'image/jpeg',
              0.9,
            ),
          ),
      );
    });
    if (window.ResizeObserver) {
      watcher = new ResizeObserver(() => alive && (fit(), clampEye(eye)));
      watcher.observe(e);
    }
  },
});

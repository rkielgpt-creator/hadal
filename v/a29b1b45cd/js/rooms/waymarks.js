// A pair of warm lights stands on the onward road, a single sea-green
// light on each side way. These are instructions from the shore you are
// leaving. They never depend on what the next stretch of silt might offer.
const Waymarks = {
  dress(d) {
    const { site, n } = d;
    if (!['shoal', 'parish', 'kelp', 'vents'].includes(site.realm.id)) return;
    n.doors.forEach((o, i) => this.door(d, o, i));
    if (!n.way) return;
    if (n.join) {
      if (site.wayLen >= 16) this.returnArch(d);
    } else if (!site.road && site.wayLen >= 13 && gmix(n.seed, 712) % 3) this.bend(d);
  },
  // Try both shoulders together. Look beyond the old gateposts, but stay
  // on the fixed length of road, clear of props and above the water.
  door(d, o, i) {
    const { lat } = d, hand = (gmix(d.n.seed, i) & 1) ? 1 : -1;
    const shoulders = [o.w + 0.14, o.w - 0.26];
    // A withy needs only a hand's breadth between the roots.
    if (d.site.realm.id === 'kelp') shoulders.push(o.w + 0.45, max(1.4, o.w - 0.42));
    for (const t of [2.6, 4, 1.5, 5.1]) {
      const cx = o.x + t * o.ux, cz = o.z + t * o.uz, h = lat.at(cx, cz);
      for (const width of shoulders) {
        const shoulder = side => {
          const x = cx + o.uz * side * width, z = cz - o.ux * side * width;
          if (!lat.mine(x, z) || !d.empty(x, z, 0.28)) return;
          const y = lat.at(x, z);
          if (y > -0.23 && abs(y - h) < 0.42) return { x, y, z, side };
        };
        const a = shoulder(hand), b = o.main || !a ? shoulder(-hand) : null;
        if (o.main ? a && b : a || b) {
          const s = o.fork ? 1.15 : o.main ? 1 : 0.82, mark = this[d.site.realm.id];
          if (a) mark(d, o, a, s);
          if (b) mark(d, o, b, s);
          return;
        }
      }
    }
  },
  // On the Shoal the pilgrims have piled up fragments of the old road.
  shoal(d, o, { x, y, z, side }, s) {
    const a = o.yaw + side * 0.35;
    for (let i = 0; i < 4; ++i)
      d.trim('slab0', x, y + (0.04 + i * 0.113) * s, z, a + i * 1.7, s * (0.8 - 0.094 * i), { role: 'path' });
    d.wick(x, y + 0.55 * s, z, !o.main);
  },
  // In the Parish two oars hold the light where their shafts cross.
  parish(d, o, { x, y, z }, s) {
    for (const k of [-1, 1]) {
      const w = k * 0.24 * s;
      d.trim('par_oar', x + w * o.uz, y - 0.08, z - w * o.ux, o.yaw, s * 0.72, { roll: k * 0.26 });
    }
    d.wick(x, y + 0.96 * s, z, !o.main);
  },
  // Each withy turns its hook in towards the passing lantern.
  kelp(d, o, { x, y, z, side }, s) {
    const k = 0.61 * s, a = o.yaw + (side > 0 ? PI : 0);
    d.trim('kel_withy', x, y - 0.04, z, a, k, { flames: false });
    d.wick(x + cos(a) * 0.505 * k, y - 0.04 + 2.09 * k, z - sin(a) * 0.505 * k, !o.main);
  },
  // In the Foundry a dead bell stands on the shoulder with a coal burning on its crown.
  vents(d, o, { x, y, z, side }, s) {
    d.trim('ven_bell', x, y - 0.04, z, o.yaw + side, 0.26 * s, { sway: false });
    d.wick(x, y + 0.6 * s, z, !o.main);
  },

  // On an otherwise unthemed road, try the outside of the bend first.
  // The land can swallow the tail of the spine or the lower fruit.
  bend(d) {
    const { site, lat, n } = d, region = site.realm.id;
    const first = roadAt(site, 0), last = roadAt(site, site.wayLen);
    const outside = sin(first.yaw - last.yaw) > 0 ? 1 : -1;
    for (const side of [outside, -outside]) {
      for (const fraction of [0.5, 0.36, 0.64]) {
        const t = site.wayLen * fraction;
        const bank = (step, gap) => {
          const p = roadAt(site, t + step, side * (n.way.w + gap)), { x, z } = p;
          if (!lat.mine(x, z) || lat.dist(x, z) < gap * 0.65 || d.cleared(x, z) ||
              !d.empty(x, z, 0.58) || d.blocksView(x, z, 0.85, 4)) return;
          const y = lat.at(x, z);
          if (y > -0.7) return { ...p, y };
        };
        const a = bank(0, 1.7);
        if (!a) continue;
        const trim = (p, m, s, sink, turn = 0) => d.trim(m, p.x, p.y - sink, p.z, p.yaw + turn, s, { src: 'bend' });
        if (region === 'shoal') {
          trim(a, 'vertebra', 0.93, 0.32, PI / 2);
          for (const i of [1, 2]) {
            const b = bank(i * 2.2, 1.7 + i * 0.27);
            if (!b) break;
            trim(b, 'vertebra', 0.93 - i * 0.19, 0.32 + i * 0.17, PI / 2 + side * i * 0.2);
          }
        } else if (region === 'parish') {
          trim(a, 'par_mast', 0.78, 0.1);
          trim(a, 'par_rose', 0.45, -5.45);
        } else if (region === 'vents') {
          trim(a, 'ven_brokenbell', 0.8, 0.12, side * PI / 2);
          const b = bank(2, 1.4);
          if (b) trim(b, 'ven_crag', 0.9, 0.05);
        } else {
          trim(a, 'kel_bull', 1.1, 0.09, side * PI / 2);
          const b = bank(1.8, 1.3);
          if (b) trim(b, 'kel_bullb', 0.87, 0.08, -side * PI / 2);
        }
        return;
      }
    }
  },

  // A road that comes back to known ground carries a high crossing. Keep
  // the middle clear for the camera, including near the crown of a hill.
  returnArch(d) {
    const { site, lat, n } = d, region = site.realm.id;
    const overhead = d.puts.filter(p => p.role === 'over' || p.m === 'kel_gate' || p.m === 'kel_curtain');
    const gap = region === 'parish' ? 3.2 : 4.5;
    for (const fraction of [0.5, 0.32, 0.68, 0.41, 0.59, 0.22, 0.78, 0.26, 0.74]) {
      const { x, z, yaw } = roadAt(site, fraction * site.wayLen);
      if (!lat.mine(x, z) || overhead.some(p => hypot(p.wx - x, p.wz - z) < gap)) continue;
      const y = lat.at(x, z);
      if (!Number.isFinite(y)) continue;
      const air = { src: 'crossing' };
      if (region === 'kelp') {
        // A moored coracle with a lamp let down from the hull.
        d.trim('kel_coracles', x, y + 7.1, z, yaw + PI / 2, 1, air);
        d.trim('kel_lamp', x, y + 4.1, z, yaw, 1.04, air);
        return;
      }
      if (region === 'vents') {
        // The road goes under a peal of three, hung out of a sword's reach.
        d.trim('ven_bells', x, y + 5.2, z, yaw + PI / 2, 1.3, air);
        return;
      }
      const w = n.way.w + (region === 'parish' ? 1.12 : 1.42), u = cos(yaw), v = -sin(yaw);
      const bank = side => {
        const bx = x + side * u * w, bz = z + side * v * w, by = lat.at(bx, bz);
        if (lat.mine(bx, bz) && lat.dist(bx, bz) > 0.25 && abs(by - y) < 1.5 && d.empty(bx, bz, region === 'parish' ? 0.48 : 0.66))
          return { x: bx, y: by, z: bz };
      };
      const a = bank(-1), b = bank(1);
      if (!a || !b) continue;
      if (region === 'parish') {
        // The rose window faces both approaches to the bridge.
        const floor = min(a.y, b.y), s = w / 2.95;
        if (abs(a.y - b.y) > 0.72 || floor + s * 3.95 < y + 3.5) continue;
        d.trim('par_arch', x, floor, z, yaw, s, air);
        d.trim('par_rose', x, floor + s * 5.94, z, yaw, 0.49 * s, air);
      } else {
        // Lay the chain link by link on a shallow sag. The two columns
        // meet the same high-water line even when the banks are uneven.
        const high = y + 5.9, count = Math.ceil(w * 2.6), sag = 1.25;
        for (const p of [a, b]) {
          d.trim('pillarB', p.x, p.y - 0.1, p.z, yaw, (high - p.y + 0.1) / 4.3, air);
          d.wick(p.x, high + 0.09, p.z, true);
        }
        for (let i = 0; i < count; i++) {
          const t = (i + 0.5) * 2 / count - 1, dx = 2 * w / count, dy = 4 * sag * t / count;
          d.trim('link', x + u * t * w, high - sag * (1 - t * t), z + v * t * w,
            yaw + PI / 2, hypot(dx, dy) / 0.61, { ...air, lean: atan2(dx, dy), spin: (i % 2) * PI / 2 });
        }
      }
      return;
    }
  },
};

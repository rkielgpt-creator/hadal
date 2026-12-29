// ───────────────────────── crafts: how people, and other things, have built between the floors (docs/LEVELS.md) ─────────────────────────
// CRAFT[kind] knows how to make a way (strip), a floor (slab), steps, a rail and what carries it all, each time with other numbers.
// Works (works.js) says where: it has laid the plates one walks on, and nothing here may stand higher than they do where anybody walks.
// J: the deck being built { P: its line [x, z, y, w], L, Q: its edges, d, o, t }, W: the Works, S: a station along it, see Works.along.

// what everything is made of, by region. l: layer of core/textures.js, s: how fine, r: rough, m: metal, c: colour as the eye sees it
const STUFF = {
  parish: {
    wood: { l: 10, s: 1.5, r: 0.78, c: '#554d3e' }, worn: { l: 10, s: 1.4, r: 0.82, c: '#6d675a' }, dark: { l: 10, s: 1.3, r: 0.84, c: '#352f28' },
    stone: { l: 0, s: 0.8, r: 0.84, c: '#565750' }, pale: { l: 0, s: 0.9, r: 0.86, c: '#6b6a5e' }, iron: { l: 3, s: 2.2, r: 0.62, m: 0.45, c: '#46302a' },
    rope: { l: 14, s: 3.6, r: 0.9, c: '#5f523b' }, green: { l: 29, s: 1.4, r: 0.92, c: '#2f3d2b' }, weed: { l: 13, s: 1.6, r: 0.6, c: '#26331f' }, bone: { l: 2, s: 0.9, r: 0.62, c: '#8f8a76' }, lamp: [1.5, 0.72, 0.2],
  },
  kelp: {
    wood: { l: 10, s: 2, r: 0.76, c: '#5c5243' }, worn: { l: 10, s: 1.8, r: 0.8, c: '#6a5f4a' }, dark: { l: 13, s: 1.2, r: 0.55, c: '#3a3423' },
    stone: { l: 0, s: 1, r: 0.8, c: '#54524f' }, pale: { l: 0, s: 1, r: 0.82, c: '#66625a' }, iron: { l: 3, s: 2.4, r: 0.6, m: 0.4, c: '#413a35' },
    rope: { l: 14, s: 4, r: 0.93, c: '#7d6e4d' }, green: { l: 29, s: 1.4, r: 0.9, c: '#40472d' }, weed: { l: 13, s: 1.3, r: 0.5, c: '#4a4a24' }, bone: { l: 2, s: 0.9, r: 0.62, c: '#928b72' }, lamp: [0.62, 1.25, 0.42],
  },
  vents: {
    wood: { l: 10, s: 1.5, r: 0.86, c: '#3b312a' }, worn: { l: 10, s: 1.5, r: 0.86, c: '#4a3d33' }, dark: { l: 10, s: 1.4, r: 0.88, c: '#241e1a' },
    stone: { l: 23, s: 1, r: 0.78, c: '#3a3230' }, pale: { l: 0, s: 0.9, r: 0.84, c: '#54453d' }, iron: { l: 3, s: 2.6, r: 0.56, m: 0.62, c: '#4b3b34' },
    rope: { l: 3, s: 3, r: 0.6, m: 0.6, c: '#3b322d' }, green: { l: 24, s: 1.6, r: 0.94, c: '#221d1b' }, weed: { l: 24, s: 1.6, r: 0.95, c: '#1d1917' }, bone: { l: 2, s: 0.9, r: 0.66, c: '#7d6c5a' }, lamp: [2, 0.62, 0.12],
  },
  shoal: {
    wood: { l: 10, s: 1.2, r: 0.84, c: '#4d463c' }, worn: { l: 10, s: 1.2, r: 0.86, c: '#6a6455' }, dark: { l: 10, s: 1.1, r: 0.86, c: '#332c25' },
    stone: { l: 0, s: 0.7, r: 0.78, c: '#555c55' }, pale: { l: 9, s: 1.6, r: 0.7, c: '#7a786a' }, iron: { l: 3, s: 1.6, r: 0.6, m: 0.55, c: '#524a44' },
    rope: { l: 14, s: 3.4, r: 0.9, c: '#6b5f46' }, green: { l: 29, s: 1.4, r: 0.92, c: '#36443a' }, weed: { l: 13, s: 1.5, r: 0.58, c: '#33402f' }, bone: { l: 2, s: 0.7, r: 0.6, c: '#96917d' }, lamp: [0.5, 1.15, 1.2],
  },
};
const CRAFT = {};
// weed that hangs from an edge
const fringe = (M, p, out, len, w = 0.05) => {
  const q = v3.add(p, out, 0.03), s = [-out[2] * w, 0, out[0] * w], b = [q[0] + out[0] * len * 0.12, q[1] - len, q[2] + out[2] * len * 0.12];
  M.leaf(v3.add(q, s, -1), v3.add(q, s), v3.add(b, s, 0.35), v3.add(b, s, -0.35), [0.8, 0.95]);
};
// a small lantern on a hook below p, lit
const hungLamp = (W, p, drop = 0.5) => {
  const M = W.at(p[0], p[2]), T = W.T, q = [p[0], p[1] - drop, p[2]], s = 0.085;
  M.paint(T.iron, 0.9);
  M.tube([p, [q[0], q[1] + 0.2, q[2]]], 0.009, 3, { cap: false });
  M.box([q[0], q[1] + 0.16, q[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1], [s * 1.25, 0.03, s * 1.25], { taper: 0.4 });
  M.box([q[0], q[1] - 0.13, q[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1], [s * 1.15, 0.018, s * 1.15]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) M.box([q[0] + a * s, q[1], q[2] + b * s], [1, 0, 0], [0, 1, 0], [0, 0, 1], [0.009, 0.13, 0.009], { soft: 0 });
  const l = max(...T.lamp);
  M.paint({ l: 16, s: 1, r: 0.3, c: '#ffffff', e: 0.75, rgb: T.lamp.map(v => v / l) });
  M.box(q, [1, 0, 0], [0, 1, 0], [0, 0, 1], [s * 0.72, 0.11, s * 0.72], { ao: [1, 1, 1], soft: 0.4 });
  W.flames.push({ p: [cm(q[0]), cm(q[1]), cm(q[2])], s: 0.15, cold: T.lamp[2] > T.lamp[0] ? 1 : 0, col: T.lamp, still: 1, ...(drop > 0.9 && { light: 2.6 }) }); // one that hangs in a room has the room to light
};
// a rope that ends in the air
const looseEnd = (M, a, dir, len, r = 0.014) => M.tube([a, v3.add(v3.add(a, dir, len * 0.12), [0, -len * 0.45, 0]), v3.add(v3.add(a, dir, len * 0.05), [0, -len, 0])], [r, r, r * 1.5], 4, { cap: true });

// ═════════ planks: what the drowned have nailed together out of whatever came down ═════════
CRAFT.plank = {
  reach: 4.4, // how far apart its legs stand
  style(J, R) {
    return {
      bw: R.rnd(0.1, 0.165), gap: R.rnd(0.012, 0.045), over: R.rnd(0.05, 0.2), log: R.chance(0.55), beams: J.P[0][3] > 1.5 ? 3 : 2, rail: R.weigh(['rope', 'timber', 'oar'], k => ({ rope: 1.2, timber: 1, oar: 0.4 })[k]),
      miss: R.rnd(0.02, 0.09), lamp: R.chance(0.6), high: R.rnd(0.96, 1.12), lean: R.rnd(0.02, 0.09), cross: R.chance(0.7), weed: R.rnd(0.3, 1.1),
    };
  },
  way(W, J, a, b) {
    const { T, R } = W, y = J.y, M = W.at((a.x + b.x) / 2, (a.z + b.z) / 2), l = b.s - a.s, n = max(1, Math.round(l / (2 * y.bw + y.gap)));
    if (J.steps && J.steps(a)) this.steps(W, J, a, b, M);
    else {
      // now and then a hatch or a door does duty for boards
      const patch = l > 2.4 && R.chance(0.22) ? R.rnd(0.3, l - 1.5) : -1, sv = [];
      let was = false;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, s = t * l;
        if (patch >= 0 && s > patch && s < patch + 1.05) continue;
        if (!was && R.chance(y.miss) && i > 0 && i < n - 1) {
          was = true;
          continue;
        }
        was = false;
        const q = W.on(a, b, t), hw = l / n / 2 - y.gap / 2, w = q.w + y.over * R.rnd(0.35, 1), e = R.rnd(-0.03, 0.03), yaw = R.rnd(-0.022, 0.022), kind = R.next(),
          S = v3.norm([q.S[0] + q.F[0] * yaw, q.S[1] + R.rnd(-0.008, 0.008), q.S[2] + q.F[2] * yaw]), F = v3.norm(v3.cross(S, q.U)), U = v3.cross(F, S), th = R.rnd(0.026, 0.04);
        M.paint(kind < 0.62 ? T.wood : kind < 0.86 ? T.worn : T.dark, R.rnd(0.68, 1.2), T.green, R.chance(0.3) ? R.rnd(0.1, 0.45) : 0);
        const o = v3.add([q.x + S[0] * e, q.y + S[1] * e, q.z + S[2] * e], U, -th + R.rnd(-0.007, 0.005));
        if (R.chance(0.035)) {
          // snapped: one end of it is still there
          const g = R.chance(0.5) ? 1 : -1;
          M.box(v3.add(o, S, g * w * 0.6), F, S, U, [hw, w * 0.4, th], { jit: 0.012, end: 0.8, taper: g > 0 ? 1 : 0.55 });
        } else M.box(o, F, S, U, [hw, w, th], { jit: 0.007, end: 0.75, ao: [1, 0.85, 0.68] });
        sv.push(q);
      }
      if (patch >= 0) {
        const q = W.on(a, b, (patch + 0.52) / l), w = min(q.w * 0.98, 1.05);
        for (let k = 0; k < 5; k++) {
          M.paint(T.worn, R.rnd(0.7, 1.05), T.green, 0.15);
          M.box(v3.add(v3.add([q.x, q.y, q.z], q.S, ((k + 0.5) / 5 - 0.5) * 2 * w), q.U, -0.025), q.S, v3.add([0, 0, 0], q.F, -1), q.U, [w / 5 - 0.008, 0.52, 0.026], { jit: 0.005 });
        }
        M.paint(T.dark, 1);
        for (const s of [-0.36, 0.36]) M.box(v3.add(v3.add([q.x, q.y, q.z], q.F, s), q.U, 0.008), q.F, q.S, q.U, [0.06, w * 0.96, 0.014], { jit: 0.004 });
      }
      for (let s = R.rnd(0.2, 1.4); s < l; s += R.rnd(0.5, 1.7) / y.weed) {
        const q = W.on(a, b, s / l), g = R.chance(0.5) ? 1 : -1;
        M.paint(T.weed, R.rnd(0.7, 1.4));
        fringe(M, v3.add([q.x, q.y - 0.06, q.z], q.S, g * (q.w + 0.05)), [q.S[0] * g, 0, q.S[2] * g], R.rnd(0.14, 0.7), R.rnd(0.02, 0.055));
      }
    }
    // what they lie on
    for (let k = 0; k < y.beams; k++) {
      const u = y.beams > 1 ? (k / (y.beams - 1)) * 2 - 1 : 0, at = (e, more) => v3.add(v3.add([e.x, e.y - 0.17, e.z], e.S, u * (e.w - 0.16)), e.F, more);
      M.paint(T.dark, R.rnd(0.8, 1.15));
      if (y.log) M.tube([at(a, -0.22), at(b, 0.22)], [0.115, 0.1], 6, { ao: 0.8, lump: 0.05 });
      else M.beam(at(a, -0.2), at(b, 0.2), 0.07, 0.1, { ao: [0.7, 0.8, 0.7] });
    }
    M.far(() => {
      M.paint(T.wood, 0.82);
      const m = W.on(a, b, 0.5);
      M.box([m.x, m.y - 0.12, m.z], m.F, m.S, m.U, [l / 2 / max(0.5, hypot(m.F[0], m.F[2])), m.w + 0.08, 0.12], { ao: [0.9, 0.7, 0.45] });
    });
  },
  steps(W, J, a, b, M) {
    const { T, R } = W, rise = b.y - a.y, n = max(1, Math.round(abs(rise) / 0.19)), run = b.s - a.s;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, q = W.on(a, b, t), y = a.y + (rise * (rise > 0 ? i + 1 : i)) / n, u = [b.x - a.x, 0, b.z - a.z], F = v3.norm(u), S = [F[2], 0, -F[0]];
      M.paint(R.chance(0.7) ? T.wood : T.worn, R.rnd(0.7, 1.15), T.green, R.chance(0.3) ? 0.3 : 0);
      M.box([q.x + S[0] * R.rnd(-0.02, 0.02), y - 0.032, q.z], F, S, [0, 1, 0], [run / n / 2 + 0.035, q.w + 0.03, R.rnd(0.026, 0.036)], { jit: 0.008, end: 0.8 });
    }
    M.paint(T.dark, 0.95);
    for (const g of [-1, 1]) M.beam(v3.add([a.x, a.y - 0.16, a.z], a.S, g * a.w * 0.86), v3.add([b.x, b.y - 0.16, b.z], b.S, g * b.w * 0.86), 0.045, 0.14, { ao: [0.8, 0.85, 0.7] });
  },
  // one length of rail from p to q ([x, y, z] on the edge), out: the way that leads off. first: it needs a post at p as well
  rail(W, J, p, q, out, first) {
    const { T, R } = W, y = J.y, M = W.at(p[0], p[2]), h = y.high, post = (e, up = h, lean = R.rnd(-0.06, 0.12)) => {
      const a = [e[0] + out[0] * 0.04, e[1] - 0.32, e[2] + out[2] * 0.04], b = [e[0] + out[0] * (0.04 + lean), e[1] + up, e[2] + out[2] * (0.04 + lean)];
      M.paint(T.dark, R.rnd(0.9, 1.35));
      if (y.rail === 'oar') M.tube([a, v3.mix(a, b, 0.55), b], [0.032, 0.03, 0.045], 5, { lump: 0.08 });
      else if (y.log) M.tube([a, b], [0.045, 0.036], 5, { lump: 0.08 });
      else M.beam(a, b, 0.036, 0.042);
      return b;
    };
    const A = first ? post(p) : [p[0] + out[0] * 0.06, p[1] + h, p[2] + out[2] * 0.06], B = post(q), down = k => [0, -h * k, 0];
    if (y.rail === 'timber') {
      M.paint(T.wood, R.rnd(0.75, 1.15));
      M.beam(v3.add(A, down(0.05)), v3.add(B, down(0.05)), 0.03, 0.05, { jit: 0.012 });
      M.paint(T.worn, R.rnd(0.7, 1.05));
      if (R.chance(0.85)) M.beam(v3.add(A, down(0.52)), v3.add(B, down(R.rnd(0.46, 0.58))), 0.022, 0.045, { jit: 0.012 });
    } else {
      const sag = R.rnd(0.05, 0.17);
      M.paint(T.rope, R.rnd(0.85, 1.2));
      M.rope(v3.add(A, down(0.04)), v3.add(B, down(0.04)), 0.02, sag, 4);
      M.rope(v3.add(A, down(0.5)), v3.add(B, down(0.5)), 0.016, sag * R.rnd(0.7, 1.5), 3);
      if (R.chance(0.14)) looseEnd(M, v3.add(A, down(0.05)), v3.norm(v3.sub(q, p)), R.rnd(0.4, 0.9));
    }
  },
  // where a rail has gone: a stump, or nothing
  gap(W, J, p, q, out) {
    const { T, R } = W;
    if (!R.chance(0.6)) return;
    const M = W.at(p[0], p[2]), a = v3.mix(p, q, R.rnd(0.05, 0.9)), h = R.rnd(0.12, 0.5);
    M.paint(T.dark, R.rnd(0.9, 1.2));
    M.beam([a[0], a[1] - 0.3, a[2]], [a[0] + out[0] * h * 0.4, a[1] + h, a[2] + out[2] * h * 0.4], 0.032, 0.036, { taper: 0.5 });
  },
  // a pair of legs under station e, down to feet [[x, y, z] or null, …] for the left and the right one
  legs(W, J, e, feet) {
    const { T, R } = W, y = J.y, M = W.at(e.x, e.z), top = [-1, 1].map(g => v3.add([e.x, e.y - 0.3, e.z], e.S, -g * (e.w - 0.02)));
    // the head they carry
    M.paint(T.dark, R.rnd(0.85, 1.15));
    const h0 = v3.add([e.x, e.y - 0.36, e.z], e.S, e.w + R.rnd(0.14, 0.34)), h1 = v3.add([e.x, e.y - 0.36, e.z], e.S, -e.w - R.rnd(0.14, 0.34));
    y.log ? M.tube([h0, h1], [0.105, 0.115], 6, { ao: 0.7 }) : M.beam(h0, h1, 0.085, 0.095, { ao: [0.8, 0.85, 0.7] });
    const G = feet.map((f, i) => f && W.post(top[i], f, y.log ? 0.125 : 0.115, { log: y.log, lean: y.lean, mat: T.dark }));
    if (!G[0] || !G[1]) {
      // no ground to stand on: struts back to where there is some
      return G;
    }
    const tall = e.y - max(feet[0][1], feet[1][1]);
    for (let u = 0.9; u < tall - 1; u += 3.4) {
      const v = min(tall - 0.4, u + 3);
      if (v - u < 1) break;
      const at = (g, d) => v3.mix(top[g], feet[g], sat(d / (top[g][1] - feet[g][1])));
      M.paint(T.wood, R.rnd(0.6, 0.95), T.green, 0.25);
      M.beam(v3.add(at(0, u), e.F, 0.1), v3.add(at(1, v), e.F, 0.1), 0.02, 0.06, { up: [0, 1, 0], jit: 0.01 });
      M.far(() => M.beam(at(0, u), at(1, v), 0.03, 0.06, { no: 'e', soft: 0 }));
      if (y.cross || R.chance(0.4)) M.beam(v3.add(at(1, u), e.F, -0.1), v3.add(at(0, v), e.F, -0.1), 0.02, 0.06, { jit: 0.01 });
      if (R.chance(0.5)) M.beam(at(0, v + 0.1), at(1, v + 0.1), 0.03, 0.055, { jit: 0.01 });
    }
    if (y.lamp && R.chance(0.4) && tall > 3) hungLamp(W, v3.add(R.chance(0.5) ? h0 : h1, [0, -0.08, 0]), R.rnd(0.3, 0.7));
    return G;
  },
  // a floor: boards across joists, on a frame
  slab(W, J) {
    const { T, R } = W, y = J.y, [cx, cz, h, yaw] = J.at, F = [sin(yaw), 0, cos(yaw)], S = [cos(yaw), 0, -sin(yaw)], M = W.at(cx, cz), turned = R.chance(0.5), A = turned ? S : F, B = turned ? [-F[0], 0, -F[2]] : S, step = 2 * y.bw + y.gap;
    // boards are cut to the shape of the floor
    let lo = 1e9, hi = -1e9;
    for (const p of J.ring) {
      const u = (p[0] - cx) * A[0] + (p[1] - cz) * A[2];
      lo = min(lo, u);
      hi = max(hi, u);
    }
    const n = max(1, Math.round((hi - lo) / step));
    for (let i = 0; i < n; i++) {
      const u = lo + ((i + 0.5) / n) * (hi - lo), hw = (hi - lo) / n / 2 - y.gap / 2;
      for (const [v0, v1] of W.chords(J, cx + A[0] * u, cz + A[2] * u, B)) {
        // long ones are joined over a joist
        let v = v0 - R.rnd(0, 0.06);
        const end = v1 + R.rnd(0, 0.06);
        while (v < end - 0.05) {
          let e = min(end, v + R.rnd(2.2, 3.6));
          if (end - e < 0.8) e = end;
          if (R.chance(y.miss * 0.5) && e < end) {
            v = e;
            continue;
          }
          const m = (v + e) / 2, th = R.rnd(0.026, 0.038), k = R.next();
          M.paint(k < 0.62 ? T.wood : k < 0.86 ? T.worn : T.dark, R.rnd(0.68, 1.18), T.green, R.chance(0.3) ? R.rnd(0.1, 0.4) : 0);
          M.box([cx + A[0] * u + B[0] * m, h - th + R.rnd(-0.006, 0.004), cz + A[2] * u + B[2] * m], A, B, [0, 1, 0], [hw, (e - v) / 2 - 0.006, th], { jit: 0.006, end: 0.8, ao: [1, 0.85, 0.68] });
          v = e;
        }
      }
    }
    for (let u = lo + 0.3; u < hi; u += 1.1) for (const [v0, v1] of W.chords(J, cx + B[0] * u, cz + B[2] * u, A, true)) {
      M.paint(T.dark, R.rnd(0.8, 1.1));
      M.beam([cx + B[0] * u + A[0] * v0, h - 0.17, cz + B[2] * u + A[2] * v0], [cx + B[0] * u + A[0] * v1, h - 0.17, cz + B[2] * u + A[2] * v1], 0.06, 0.09, { ao: [0.7, 0.8, 0.68], no: 't' });
    }
    // the frame round it
    for (let i = 0; i < J.ring.length; i++) {
      const p = J.ring[i], q = J.ring[(i + 1) % J.ring.length];
      M.paint(T.dark, R.rnd(0.9, 1.2));
      M.beam([p[0], h - 0.15, p[1]], [q[0], h - 0.15, q[1]], 0.05, 0.12, { ao: [0.9, 0.85, 0.5] });
      for (let k = 0; k < 2; k++) if (R.chance(0.6 * y.weed)) {
        const m = v3.mix([p[0], h - 0.1, p[1]], [q[0], h - 0.1, q[1]], R.next()), o = v3.norm([m[0] - cx, 0, m[2] - cz]);
        M.paint(T.weed, R.rnd(0.7, 1.4));
        fringe(M, m, o, R.rnd(0.2, 0.8), R.rnd(0.02, 0.055));
      }
    }
    M.far(() => {
      M.paint(T.wood, 0.82);
      M.plate(W.faceUp(J.ring), h, 0.25);
    });
    const c = J.ring.length > 4 ? J.ring.filter((_, i) => i % 2 === 0) : J.ring;
    c.forEach((p, i) => {
      const a = [lerp(p[0], cx, 0.05), h - 0.25, lerp(p[1], cz, 0.05)], f = W.foot(J, a[0], a[2], a[1]);
      if (!f) return;
      const leg = W.post(a, f, 0.13, { log: y.log, lean: y.lean * 0.6, from: [cx, cz], mat: T.dark });
      if (!leg) return;
      // braces up into the frame
      if (a[1] - f[1] > 1.6) for (const g of [1, c.length - 1]) {
        const q = c[(i + g) % c.length], d = v3.norm([q[0] - p[0], 0, q[1] - p[1]]);
        M.paint(T.wood, R.rnd(0.6, 0.9));
        M.beam(v3.add(a, [0, -1.2, 0]), v3.add(v3.add(a, d, 1.1), [0, 0.03, 0]), 0.03, 0.05);
      }
      if (y.lamp && i === 0 && a[1] - f[1] > 3) hungLamp(W, v3.mix(a, [cx, a[1], cz], 0.25), 0.4);
    });
  },
};

// ═════════ rope: two cables, boards tied across, nothing underneath. It hangs from masts where it begins and ends ═════════
CRAFT.rope = {
  ...CRAFT.plank,
  reach: 2.4,
  rung: 1.2,
  keeps: 1,
  style(J, R) {
    return { ...CRAFT.plank.style(J, R), rail: 'rope', bw: R.rnd(0.07, 0.11), gap: R.rnd(0.06, 0.15), over: 0.03, miss: R.rnd(0.03, 0.1), beams: 2, high: 1.05, weed: R.rnd(0.5, 1.6), net: R.chance(0.45) };
  },
  way(W, J, a, b, i) {
    const { T, R } = W, y = J.y, M = W.at((a.x + b.x) / 2, (a.z + b.z) / 2), l = b.s - a.s, n = max(1, Math.round(l / (2 * y.bw + y.gap)));
    let was = false;
    for (let k = 0; k < n; k++) {
      if (!was && R.chance(y.miss)) {
        was = true;
        continue;
      }
      was = false;
      const q = W.on(a, b, (k + 0.5) / n), S = v3.norm([q.S[0], q.S[1] + R.rnd(-0.03, 0.03), q.S[2]]), F = v3.norm(v3.cross(S, q.U)), U = v3.cross(F, S);
      M.paint(R.chance(0.65) ? T.worn : T.wood, R.rnd(0.68, 1.15), T.green, R.chance(0.3) ? 0.3 : 0);
      M.box(v3.add([q.x, q.y, q.z], U, -0.024), F, S, U, [y.bw * R.rnd(0.85, 1.1), q.w - 0.05 + R.rnd(-0.06, 0.04), 0.022], { jit: 0.008, end: 0.8 });
    }
    M.paint(T.rope, R.rnd(0.85, 1.05));
    for (const g of [-1, 1]) for (const u of [0, 0.13]) M.tube([v3.add(v3.add([a.x, a.y - 0.055, a.z], a.S, g * (a.w - 0.1 - u)), a.F, -0.04), v3.add(v3.add([b.x, b.y - 0.055, b.z], b.S, g * (b.w - 0.1 - u)), b.F, 0.04)], 0.024, 5, { cap: false, ao: 0.7 });
    for (let s = R.rnd(0.2, 1.2); s < l; s += R.rnd(0.5, 1.6) / y.weed) {
      const q = W.on(a, b, s / l), g = R.chance(0.5) ? 1 : -1;
      M.paint(T.weed, R.rnd(0.7, 1.4));
      fringe(M, v3.add([q.x, q.y - 0.05, q.z], q.S, g * (q.w - 0.05)), [q.S[0] * g, 0, q.S[2] * g], R.rnd(0.15, 0.8), R.rnd(0.02, 0.05));
    }
    M.far(() => {
      const m = W.on(a, b, 0.5);
      M.paint(T.worn, 0.75);
      M.box([m.x, m.y - 0.04, m.z], m.F, m.S, m.U, [l / 2 + 0.03, m.w, 0.03], {});
      M.paint(T.rope, 0.9);
      for (const g of [-1, 1]) M.beam(v3.add([a.x, a.y + 1, a.z], a.S, g * a.w), v3.add([b.x, b.y + 1, b.z], b.S, g * b.w), 0.025, 0.025, { no: 'e', soft: 0 });
    });
  },
  legs: null,
  // the hand ropes sag from hanger to hanger; two thin lines go down from them to the boards
  rail(W, J, p, q, out, first) {
    const { T, R } = W, M = W.at(p[0], p[2]), h = [out[0] * 0.05, J.y.high, out[2] * 0.05], a = v3.add(p, h), b = v3.add(q, h);
    M.paint(T.rope, R.rnd(0.85, 1.15));
    M.rope(a, b, 0.026, 0.03, 2);
    M.tube([[p[0], p[1] - 0.05, p[2]], a], 0.011, 3, { cap: false });
    const m = v3.mix(p, q, 0.5);
    M.tube([a, [m[0], m[1] - 0.05, m[2]], b], 0.009, 3, { cap: false });
    if (J.y.net && R.chance(0.7)) {
      M.rope(v3.add(a, [0, -0.5, 0]), v3.add(b, [0, -0.5, 0]), 0.009, 0.03, 2, { n: 3 });
      M.rope(v3.add(a, [0, -0.25, 0]), v3.add(b, [0, -0.75, 0]), 0.009, 0, 1, { n: 3 });
      M.rope(v3.add(a, [0, -0.75, 0]), v3.add(b, [0, -0.25, 0]), 0.009, 0, 1, { n: 3 });
    }
    if (R.chance(0.06)) looseEnd(M, a, v3.norm(v3.sub(q, p)), R.rnd(0.5, 1.1));
  },
  gap() {},
  // two masts at each end, stayed backwards
  end(W, J, e, g) {
    const { T, R } = W, M = W.at(e.x, e.z), F = v3.norm([e.F[0], 0, e.F[2]]), tops = [];
    for (const k of [-1, 1]) {
      const p = v3.add(v3.add([e.x, e.y, e.z], e.S, k * (e.w + 0.16)), F, g * 0.1), h = R.rnd(1.7, 2.3), low = max(W.land(p[0], p[2]) - 0.4, p[1] - 9);
      M.paint(T.dark, R.rnd(1, 1.25), T.green, 0.2);
      M.tube([[p[0], low, p[2]], [p[0], p[1], p[2]], [p[0] + e.S[0] * k * 0.08, p[1] + h, p[2] + e.S[2] * k * 0.08]], [0.13, 0.12, 0.085], 6, { lump: 0.05 });
      W.solid(p[0], p[2], 0.15, p[1] - 0.3, p[1] + h, 'wood');
      tops.push([p[0], p[1] + h * 0.94, p[2]]);
      M.paint(T.rope, 1);
      // the hand rope goes up to it, and a stay down behind
      M.rope(v3.add(v3.add([e.x, e.y + J.y.high, e.z], e.S, k * (e.w + 0.05)), F, -g * 0.1), v3.add(tops[tops.length - 1], [0, -0.25, 0]), 0.024, 0.02, 2);
      const s = v3.add(p, F, g * 1.9), low2 = W.floorBelow(s[0], s[2], p[1] + 0.3, W.land(s[0], s[2]));
      if (p[1] - low2 < 5) M.tube([v3.add(tops[tops.length - 1], [0, -0.1, 0]), [s[0], low2, s[2]]], 0.02, 4, { cap: false });
      for (const u of [0.55, 0.62, 0.7]) M.tube([0, 1, 2, 3, 4].map(q => [p[0] + sin((q / 4) * TAU) * 0.125, p[1] + h * u, p[2] + cos((q / 4) * TAU) * 0.125]), 0.02, 3, { cap: false });
    }
    if (R.chance(0.5)) hungLamp(W, v3.add(tops[0], [0, -0.1, 0]), 0.35);
  },
  slab: CRAFT.plank.slab && ((W, J) => CRAFT.plank.slab(W, J)),
};
CRAFT.rope.steps = CRAFT.plank.steps;

// ═════════ stone: arches on piers, paved, with a parapet that has lost some of its blocks ═════════
CRAFT.stone = {
  reach: 6.2,
  tall: 30,
  rung: 1.5,
  keeps: 0.9,
  railH: 0.95,
  railR: 0.16,
  firm: true,
  style(J, R) {
    return { pointed: R.chance(0.6), blk: R.rnd(0.42, 0.66), pier: R.rnd(0.5, 0.75), rise: R.rnd(0.55, 0.9), cope: R.chance(0.7), pierced: R.chance(0.4), weed: R.rnd(0.2, 0.9), pale: R.chance(0.4), lamp: R.chance(0.35), over: 0.12 };
  },
  begin(W, J) {
    // where it stands on piers, an arch leaps from each to the next
    J.y.top = J.y.pale ? W.T.pale : W.T.stone;
  },
  block(W, M, o, X, Y, Z, h, k = 1) {
    const { T, R } = W;
    M.paint(R.chance(0.8) ? T.stone : T.pale, R.rnd(0.72, 1.14) * k, T.green, R.chance(0.25) ? R.rnd(0.15, 0.5) : 0);
    M.box(o, X, Y, Z, h, { jit: min(0.03, h[0] * 0.12), soft: 0.34, ao: [1, 0.9, 0.7] });
  },
  // paving: rows of flags, no two alike
  paveRow(W, M, q, len, w, th = 0.09) {
    const { T, R } = W, n = max(2, Math.round((w * 2) / R.rnd(0.55, 0.85)));
    let u = -w;
    for (let k = 0; k < n; k++) {
      const e = k === n - 1 ? w : u + ((w * 2) / n) * R.rnd(0.8, 1.2), v = min(e, w), hw = (v - u) / 2 - 0.012;
      if (hw > 0.04 && !R.chance(0.03)) {
        M.paint(R.chance(0.7) ? T.stone : T.pale, R.rnd(0.75, 1.2), T.green, R.chance(0.3) ? R.rnd(0.1, 0.45) : 0);
        M.box(v3.add(v3.add([q.x, q.y, q.z], q.S, (u + v) / 2), q.U, -th + R.rnd(-0.012, 0.004)), q.S, q.F, v3.add([0, 0, 0], q.U, 1).map(c => c), [hw, len / 2 - 0.012, th], { jit: 0.012, soft: 0.3, no: 'b' });
      }
      u = v;
    }
  },
  way(W, J, a, b, i) {
    const { T, R } = W, y = J.y, M = W.at((a.x + b.x) / 2, (a.z + b.z) / 2), l = b.s - a.s, steps = J.steps(a), mid = W.on(a, b, 0.5), F = v3.norm([b.x - a.x, 0, b.z - a.z]), S = mid.S;
    if (steps) {
      const rise = b.y - a.y, n = max(1, Math.round(abs(rise) / 0.19));
      for (let k = 0; k < n; k++) {
        const q = W.on(a, b, (k + 0.5) / n), h = a.y + (rise * (rise > 0 ? k + 1 : k)) / n;
        M.paint(R.chance(0.7) ? T.stone : T.pale, R.rnd(0.78, 1.15), T.green, R.chance(0.3) ? 0.3 : 0);
        M.box([q.x, h - 0.12, q.z], S, F, [0, 1, 0], [q.w + 0.02, l / n / 2 + 0.05, 0.12], { jit: 0.014, soft: 0.3 });
      }
    } else {
      const n = max(1, Math.round(l / 0.78));
      for (let k = 0; k < n; k++) this.paveRow(W, M, W.on(a, b, (k + 0.5) / n), l / n, lerp(a.w, b.w, (k + 0.5) / n) - 0.02);
    }
    // the body under it: a course of long stones that stands out a little, then the arch or the solid wall
    const t = 0.34, y0 = -0.2, side = (e, g, d) => v3.add([e.x, e.y + d, e.z], e.S, g * e.w);
    for (const g of [-1, 1]) {
      const n = max(1, Math.round(l / 1.1));
      for (let k = 0; k < n; k++) {
        const q = W.on(a, b, (k + 0.5) / n), Y = v3.norm([b.x - a.x, b.y - a.y, b.z - a.z]), Z = v3.cross(q.S, Y);
        this.block(W, M, v3.add([q.x, q.y - 0.16, q.z], q.S, g * (q.w + 0.01)), q.S, Y, Z, [0.13, l / n / 2 - 0.006, 0.13]);
      }
    }
    this.arch(W, J, M, a, b, i);
    for (let s = R.rnd(0.3, 2); s < l; s += R.rnd(0.8, 2.4) / y.weed) {
      const q = W.on(a, b, s / l), g = R.chance(0.5) ? 1 : -1;
      M.paint(T.weed, R.rnd(0.7, 1.3));
      fringe(M, v3.add([q.x, q.y - 0.3, q.z], q.S, g * (q.w + 0.13)), [q.S[0] * g, 0, q.S[2] * g], R.rnd(0.3, 1.4), R.rnd(0.03, 0.08));
    }
  },
  // is there a pier at this place along the line?
  stands: (J, s) => J.held.some(e => abs(e - s) < 0.6),
  arch(W, J, M, a, b) {
    const { T, R } = W, y = J.y, l = b.s - a.s, A = this.stands(J, a.s), B = this.stands(J, b.s), N = l > 2.4 ? 8 : 3, thick = 0.42,
      // the open height under the crown, less where the land is near
      low = max(0.3, min(...[0.3, 0.5, 0.7].map(t => { const q = W.on(a, b, t); return q.y - W.land(q.x, q.z); }))),
      half = l / 2 - y.pier, H = J.solid ? 0 : min(half * (y.pointed ? 1.25 : 0.95) * y.rise, low - 0.75, 5.5), arch = H > 0.7 && half > 0.7;
    // how far below the road its underside lies, t: 0 … 1 along the bay
    const under = t => {
      if (!arch) return min(low, 0.62);
      const u = abs(t - 0.5) * l;
      if (u >= half) return thick + H;
      const v = u / half;
      return thick + H * (1 - (y.pointed ? Math.pow(1 - v, 0.72) * (1.08 - 0.08 * v) : sqrt(1 - v * v)));
    };
    J.under = under;
    const row = [];
    for (let k = 0; k <= N * 2; k++) {
      const t = arch ? (k <= 0 ? 0 : k >= N * 2 ? 1 : 0.5 + ((k / N - 1) * half) / l) : k / (N * 2), q = W.on(a, b, t);
      row.push({ q, d: under(clamp(t, y.pier / l + 1e-3, 1 - y.pier / l - 1e-3)), t });
    }
    const at = (r, g, d) => v3.add([r.q.x, r.q.y - d, r.q.z], r.q.S, g * (r.q.w - 0.06));
    // side walls and the vault
    for (const g of [-1, 1]) {
      M.paint(T.stone, R.rnd(0.72, 0.84), T.green, 0.12);
      M.frame(W.on(a, b, 0.5).S, v3.norm([b.x - a.x, 0, b.z - a.z]), v3.cross(W.on(a, b, 0.5).S, v3.norm([b.x - a.x, 0, b.z - a.z])));
      const n = [row[N].q.S[0] * g, 0, row[N].q.S[2] * g], c = row.map(r => [at(r, g, 0.2), at(r, g, r.d)].map((p, i) => M.v(p[0], p[1], p[2], n[0], i ? -0.1 : 0, n[2], i ? 0.6 : 0.85)));
      for (let k = 0; k < row.length - 1; k++) g < 0 ? M.quad(c[k][0], c[k][1], c[k + 1][1], c[k + 1][0]) : M.quad(c[k][0], c[k + 1][0], c[k + 1][1], c[k][1]);
      // stones that stand out of the wall
      for (let k = 0; k < l * 0.9; k++) {
        const t = R.rnd(0.06, 0.94), q = W.on(a, b, t), d = R.rnd(0.35, max(0.4, under(t) - 0.12));
        this.block(W, M, v3.add([q.x, q.y - d, q.z], q.S, g * (q.w - 0.09)), q.S, q.F, q.U, [0.06, R.rnd(0.14, 0.32), R.rnd(0.08, 0.15)]);
      }
    }
    M.paint(T.stone, 0.85);
    {
      const c = row.map((r, k) => {
        const p = at(r, -1, r.d), q = at(r, 1, r.d), e = row[min(row.length - 1, k + 1)], f = row[max(0, k - 1)], n = v3.norm(v3.cross(v3.sub(at(e, 1, e.d), at(f, 1, f.d)), row[N].q.S));
        const s = n[1] > 0 ? -1 : 1;
        return [M.v(p[0], p[1], p[2], n[0] * s, n[1] * s, n[2] * s, 0.66), M.v(q[0], q[1], q[2], n[0] * s, n[1] * s, n[2] * s, 0.66)];
      });
      for (let k = 0; k < c.length - 1; k++) M.quad(c[k][0], c[k][1], c[k + 1][1], c[k + 1][0]);
    }
    if (arch) {
      // the ring of cut stones
      const m = max(6, Math.round((half * 2.4) / 0.42));
      for (const g of [-1, 1]) for (let k = 0; k < m; k++) {
        const t0 = 0.5 + (((k / m) * 2 - 1) * half) / l, t1 = 0.5 + ((((k + 1) / m) * 2 - 1) * half) / l, p = W.on(a, b, t0), q = W.on(a, b, t1), u = [p.x, p.y - under(t0 + 1e-4), p.z], v = [q.x, q.y - under(t1 - 1e-4), q.z],
          Y = v3.norm(v3.sub(v, u)), X = W.on(a, b, (t0 + t1) / 2).S, Z = v3.cross(X, Y), c = v3.mix(u, v, 0.5), e = Z[1] < 0 ? -1 : 1;
        this.block(W, M, v3.add(v3.add(c, X, g * (p.w - 0.08)), Z, 0.15 * e), X, Y, Z, [0.13, v3.len(v3.sub(v, u)) / 2 + 0.01, 0.19 + (k === (m >> 1) ? 0.06 : 0)], 1.06);
      }
    }
    M.far(() => {
      M.paint(T.stone, 0.8);
      for (const [t0, t1] of arch ? [[0, 0.18], [0.18, 0.5], [0.5, 0.82], [0.82, 1]] : [[0, 1]]) {
        const p = W.on(a, b, t0), q = W.on(a, b, t1), m = W.on(a, b, (t0 + t1) / 2), d = under(clamp((t0 + t1) / 2, 0.01, 0.99));
        M.box([m.x, m.y - d / 2, m.z], v3.norm([q.x - p.x, 0, q.z - p.z]), m.S, [0, 1, 0], [((t1 - t0) * l) / 2, m.w, d / 2 + abs(q.y - p.y) / 2], {});
      }
    });
  },
  // a pier: courses of blocks, a little out of true, on a wider foot
  legs(W, J, e, feet) {
    const { T, R } = W, y = J.y, M = W.at(e.x, e.z), g = min(...feet.map(f => (f ? f[1] : 1e9)), W.land(e.x, e.z)), F = v3.norm([e.F[0], 0, e.F[2]]), top = e.y - 0.4, h = top - g;
    this.pier(W, M, [e.x, 0, e.z], e.S, F, e.w - 0.04, y.pier, g, top, y.blk);
    if (y.lamp && R.chance(0.4) && h > 3) hungLamp(W, v3.add([e.x, e.y - 0.4, e.z], e.S, (R.chance(0.5) ? 1 : -1) * (e.w + 0.3)), 0.25);
    return feet;
  },
  pier(W, M, o, S, F, w, d, g, top, blk) {
    const { R, T } = W, n = max(1, Math.round((top - g + 0.4) / blk)), h = (top - g + 0.4) / n;
    for (let k = 0; k < n; k++) {
      const foot = k < 2 ? 0.16 - 0.08 * k : k === n - 1 ? 0.1 : 0, m = R.rnd(-0.035, 0.035), f = R.rnd(-0.03, 0.03), yy = g - 0.4 + (k + 0.5) * h, c = v3.add(v3.add([o[0], yy, o[2]], S, m), F, f);
      // two blocks side by side, or one across
      if (w > 0.8 && k % 2) for (const s of [-1, 1]) this.block(W, M, v3.add(c, S, (s * (w + foot)) / 2), S, F, [0, 1, 0], [(w + foot) / 2 - 0.006, d + foot, h / 2 - 0.004]);
      else this.block(W, M, c, S, F, [0, 1, 0], [w + foot, d + foot, h / 2 - 0.004]);
    }
    M.far(() => (M.paint(T.stone, 0.85), M.box([o[0], (g + top) / 2 - 0.2, o[2]], S, F, [0, 1, 0], [w, d, (top - g) / 2 + 0.2], { no: 'tb' })));
    // a row of circles is its wall
    const m = max(1, Math.ceil(w / d));
    for (let k = 0; k < m; k++) {
      const u = m > 1 ? ((k / (m - 1)) * 2 - 1) * (w - d * 0.8) : 0;
      W.solid(o[0] + S[0] * u, o[2] + S[2] * u, d * 1.08, g, top, 'stone');
    }
  },
  rail(W, J, p, q, out) {
    const { T, R } = W, y = J.y, M = W.at(p[0], p[2]), l = v3.len(v3.sub(q, p)), Y = v3.norm(v3.sub(q, p)), X = v3.norm([Y[2], 0, -Y[0]]), Z = v3.cross(X, Y), at = (s, h) => v3.add(v3.add(v3.mix(p, q, s), out, -0.1), [0, h, 0]), n = max(1, Math.round(l / R.rnd(0.6, 0.95))), H = 0.72;
    for (let k = 0; k < n; k++) {
      const s = (k + 0.5) / n;
      if (y.pierced && k % 2) {
        this.block(W, M, at(s, 0.1), X, Y, Z, [0.12, l / n / 2, 0.1]);
        continue;
      }
      this.block(W, M, at(s, H / 2), X, Y, Z, [0.13, l / n / 2 - 0.005, H / 2]);
    }
    if (y.cope || y.pierced) for (let k = 0, m = max(1, Math.round(l / 1.1)); k < m; k++) if (!R.chance(0.06)) this.block(W, M, at((k + 0.5) / m, H + 0.08), X, Y, Z, [0.18, l / m / 2 - 0.006, 0.085], 1.1);
  },
  gap(W, J, p, q, out) {
    const { R } = W, M = W.at(p[0], p[2]), Y = v3.norm(v3.sub(q, p)), X = v3.norm([Y[2], 0, -Y[0]]), Z = v3.cross(X, Y);
    for (let k = 0; k < 3; k++) if (R.chance(0.6)) {
      const h = R.rnd(0.06, 0.24), c = v3.add(v3.mix(p, q, (k + 0.5) / 3), out, R.rnd(-0.18, -0.04));
      this.block(W, M, [c[0], c[1] + h * 0.8, c[2]], X, Y, Z, [R.rnd(0.09, 0.14), R.rnd(0.12, 0.3), h]);
    }
  },
  // a floor of flags on a wall, or on pillars
  slab(W, J) {
    const { T, R } = W, y = J.y, [cx, cz, h, yaw] = J.at, A = [sin(yaw), 0, cos(yaw)], B = [cos(yaw), 0, -sin(yaw)], M = W.at(cx, cz);
    J.y.top = T.stone;
    let lo = 1e9, hi = -1e9;
    for (const p of J.ring) {
      const u = (p[0] - cx) * A[0] + (p[1] - cz) * A[2];
      lo = min(lo, u);
      hi = max(hi, u);
    }
    const n = max(1, Math.round((hi - lo) / 0.82));
    for (let i = 0; i < n; i++) {
      const u = lo + ((i + 0.5) / n) * (hi - lo), d = (hi - lo) / n / 2 - 0.012;
      for (const [v0, v1] of W.chords(J, cx + A[0] * u, cz + A[2] * u, B)) {
        const m = max(1, Math.round((v1 - v0) / R.rnd(0.7, 1.05)));
        for (let k = 0; k < m; k++) {
          const v = lerp(v0, v1, (k + 0.5) / m);
          if (R.chance(0.02)) continue;
          M.paint(R.chance(0.7) ? T.stone : T.pale, R.rnd(0.75, 1.2), T.green, R.chance(0.3) ? R.rnd(0.1, 0.45) : 0);
          M.box([cx + A[0] * u + B[0] * v, h - 0.09 + R.rnd(-0.012, 0.004), cz + A[2] * u + B[2] * v], B, A, [0, 1, 0], [(v1 - v0) / m / 2 - 0.012, d, 0.09], { jit: 0.012, soft: 0.3, no: 'b' });
        }
      }
    }
    // bed, cornice, and what carries it
    M.paint(T.stone, 0.7);
    for (const q of J.own) M.plate(W.faceUp(cornersOf(q)), h - 0.1, 0.45, { ao: [0.7, 0.8, 0.62] });
    M.far(() => (M.paint(T.stone, 0.85), M.plate(W.faceUp(J.ring), h, 0.55)));
    const N = J.ring.length;
    for (let i = 0; i < N; i++) {
      const p = J.ring[i], q = J.ring[(i + 1) % N], l = hypot(q[0] - p[0], q[1] - p[1]), Y = [(q[0] - p[0]) / l, 0, (q[1] - p[1]) / l], X = [Y[2], 0, -Y[0]], m = max(1, Math.round(l / 1.1));
      for (let k = 0; k < m; k++) {
        const s = (k + 0.5) / m;
        this.block(W, M, [lerp(p[0], q[0], s), h - 0.16, lerp(p[1], q[1], s)], X, Y, [0, 1, 0].map((v, j) => v3.cross(X, Y)[j]), [0.14, l / m / 2 - 0.006, 0.13]);
        if (R.chance(0.3 * y.weed)) {
          const o = v3.norm([lerp(p[0], q[0], s) - cx, 0, lerp(p[1], q[1], s) - cz]);
          M.paint(T.weed, R.rnd(0.7, 1.3));
          fringe(M, v3.add([lerp(p[0], q[0], s), h - 0.3, lerp(p[1], q[1], s)], o, 0.13), o, R.rnd(0.3, 1.2), 0.05);
        }
      }
    }
    if (J.hung) return;
    const c = N > 4 ? J.ring.filter((_, i) => i % 3 === 0) : J.ring;
    for (const p of c) {
      const a = [lerp(p[0], cx, 0.16), h - 0.5, lerp(p[1], cz, 0.16)], f = W.foot(J, a[0], a[2], a[1], 30);
      if (f) this.pier(W, M, a, B, A, 0.42, 0.42, f[1], a[1], y.blk);
    }
  },
};

// ═════════ iron: girders, plates and pipes of the foundry ═════════
CRAFT.iron = {
  reach: 5.2,
  tall: 30,
  rung: 1.7,
  keeps: 0.95,
  railH: 1.05,
  style(J, R) {
    return { truss: R.chance(0.55), deep: R.rnd(0.5, 0.85), mesh: R.chance(0.45), pipes: R.int(0, 3), lattice: R.chance(0.6), lamp: R.chance(0.7), miss: R.rnd(0, 0.06), plate: R.rnd(0.8, 1.5), hot: R.chance(0.3) };
  },
  // an I of three plates from a to b, h half as deep, w half as wide
  girder(M, a, b, h, w, k = 1, T) {
    M.paint(T.iron, k);
    M.beam(a, b, 0.018, h, { ao: [0.7, 0.8, 0.5], soft: 0.1, no: 'e' });
    for (const g of [-1, 1]) M.beam(v3.add(a, [0, g * h, 0]), v3.add(b, [0, g * h, 0]), w, 0.02, { soft: 0.15, ao: g > 0 ? [1, 0.9, 0.5] : [0.8, 0.8, 0.5] });
  },
  rivet(M, p, n, r = 0.022) {
    const [s, u] = across3(n), c = v3.add(p, n, r * 0.9), q = [v3.add(p, s, r), v3.add(p, u, r), v3.add(p, s, -r), v3.add(p, u, -r)];
    M.frame(s, u, v3.cross(s, u));
    const t = M.v(...c, ...n, 1), e = q.map((v, i) => { const d = v3.norm(v3.add(v3.sub(v, p), n, r)); return M.v(...v, ...d, 0.8); });
    const up = v3.dot(v3.cross(v3.sub(q[1], q[0]), v3.sub(c, q[0])), n) > 0;
    for (let i = 0; i < 4; i++) up ? M.tri(e[i], e[(i + 1) % 4], t) : M.tri(e[(i + 1) % 4], e[i], t);
  },
  way(W, J, a, b, i) {
    const { T, R } = W, y = J.y, M = W.at((a.x + b.x) / 2, (a.z + b.z) / 2), l = b.s - a.s, A = [a.x, a.y, a.z], B = [b.x, b.y, b.z];
    if (J.steps(a)) {
      const rise = b.y - a.y, n = max(1, Math.round(abs(rise) / 0.2));
      for (let k = 0; k < n; k++) {
        const q = W.on(a, b, (k + 0.5) / n), h = a.y + (rise * (rise > 0 ? k + 1 : k)) / n, F = v3.norm([b.x - a.x, 0, b.z - a.z]);
        M.paint(T.iron, R.rnd(0.85, 1.3));
        for (const u of [-0.1, 0, 0.1]) M.box([q.x + F[0] * u, h - 0.02, q.z + F[2] * u], F, q.S, [0, 1, 0], [0.036, q.w, 0.018], { soft: 0.1 });
      }
      for (const g of [-1, 1]) this.girder(M, v3.add(v3.add(A, a.S, g * a.w), [0, -0.12, 0]), v3.add(v3.add(B, b.S, g * b.w), [0, -0.12, 0]), 0.15, 0.05, R.rnd(0.85, 1.1), T);
      return void M.far(() => {
        const m = W.on(a, b, 0.5);
        M.paint(T.iron, 0.9);
        M.box([m.x, m.y - 0.1, m.z], m.F, m.S, m.U, [hypot(l, rise) / 2, m.w, 0.08]);
      });
    }
    const n = max(1, Math.round(l / y.plate));
    for (let k = 0; k < n; k++) {
      const q = W.on(a, b, (k + 0.5) / n), h = l / n / 2 - 0.008;
      if (y.mesh || R.chance(0.12)) {
        // a grating: one sees through it
        M.paint(T.iron, R.rnd(0.9, 1.25));
        const m = Math.round((q.w * 2) / 0.165);
        for (let j = 0; j < m; j++) M.box(v3.add(v3.add([q.x, q.y, q.z], q.S, ((j + 0.5) / m - 0.5) * 2 * q.w), q.U, -0.022), q.S, q.F, q.U, [0.014, h, 0.02], { soft: 0.1, no: 'e' });
        for (const u of [-0.96, 0, 0.96]) M.box(v3.add(v3.add([q.x, q.y, q.z], q.F, u * h), q.U, -0.026), q.F, q.S, q.U, [0.016, q.w, 0.022], { soft: 0.1 });
      } else {
        const tip = R.chance(y.miss) ? R.rnd(-0.05, 0.05) : 0, S = v3.norm([q.S[0], q.S[1] + tip, q.S[2]]), F = v3.norm(v3.cross(S, q.U)), U = v3.cross(F, S);
        M.paint(T.iron, R.rnd(0.75, 1.35));
        M.box(v3.add([q.x, q.y, q.z], U, -0.014), F, S, U, [h, q.w + 0.03, 0.014], { jit: 0.004, soft: 0.12 });
        M.paint(T.iron, 1.2);
        for (const g of [-1, 1]) for (let u = -h + 0.12; u < h; u += 0.3) this.rivet(M, v3.add(v3.add([q.x, q.y, q.z], S, g * (q.w - 0.07)), F, u), U);
      }
      if (k % 2 === 0) {
        M.paint(T.iron, 0.8);
        const e = v3.add([q.x, q.y - 0.12, q.z], q.F, -h);
        M.beam(v3.add(e, q.S, -q.w), v3.add(e, q.S, q.w), 0.03, 0.07, { ao: [0.6, 0.7, 0.5], soft: 0.1 });
      }
    }
    for (const g of [-1, 1]) {
      const p = v3.add(A, a.S, g * a.w), q = v3.add(B, b.S, g * b.w);
      if (y.truss) {
        // a lattice under each side
        const D = [0, -y.deep, 0], m = max(2, Math.round(l / 0.95));
        M.paint(T.iron, R.rnd(0.85, 1.1));
        M.beam(v3.add(p, [0, -0.07, 0]), v3.add(q, [0, -0.07, 0]), 0.045, 0.045, { soft: 0.12, no: 'e' });
        M.beam(v3.add(p, D), v3.add(q, D), 0.045, 0.045, { soft: 0.12, no: 'e' });
        for (let k = 0; k < m; k++) {
          const u = v3.mix(p, q, k / m), v = v3.mix(p, q, (k + 1) / m), c = v3.mix(u, v, 0.5);
          M.beam(v3.add(u, [0, -0.08, 0]), v3.add(c, D), 0.022, 0.03, { soft: 0.1, no: 'e' });
          M.beam(v3.add(c, D), v3.add(v, [0, -0.08, 0]), 0.022, 0.03, { soft: 0.1, no: 'e' });
        }
      } else this.girder(M, v3.add(p, [0, -0.2, 0]), v3.add(q, [0, -0.2, 0]), 0.17, 0.075, R.rnd(0.85, 1.1), T);
    }
    // pipes that go the same way
    for (let k = 0; k < y.pipes; k++) {
      const r = [0.1, 0.065, 0.05][k], u = [0.35, -0.3, -0.62][k], d = -0.3 - r, p = v3.add(v3.add(A, a.S, u * a.w), [0, d, 0]), q = v3.add(v3.add(B, b.S, u * b.w), [0, d, 0]);
      M.paint(k ? T.iron : T.pale, R.rnd(0.8, 1.2));
      M.tube([p, q], r, 7, { cap: false, ao: 0.7 });
      M.tube([v3.mix(p, q, 0.49), v3.mix(p, q, 0.51)], r * 1.5, 7, { ao: 0.7 });
    }
    M.far(() => {
      const m = W.on(a, b, 0.5);
      M.paint(T.iron, 0.95);
      M.box([m.x, m.y - 0.02, m.z], m.F, m.S, m.U, [l / 2, m.w, 0.02]);
      for (const g of [-1, 1]) M.beam(v3.add(v3.add(A, a.S, g * a.w), [0, -y.deep / 2, 0]), v3.add(v3.add(B, b.S, g * b.w), [0, -y.deep / 2, 0]), 0.03, y.deep / 2, { no: 'e', soft: 0 });
    });
  },
  rail(W, J, p, q, out, first) {
    const { T, R } = W, M = W.at(p[0], p[2]), h = 1.05, at = (e, y) => [e[0] + out[0] * 0.03, e[1] + y, e[2] + out[2] * 0.03];
    M.paint(T.iron, R.rnd(0.95, 1.25));
    for (const e of first ? [p, q] : [q]) M.tube([at(e, -0.15), at(e, h)], 0.024, 5);
    M.tube([at(p, h - 0.02), at(q, h - 0.02)], 0.03, 6, { cap: false });
    M.tube([at(p, h * 0.52), at(q, h * 0.52)], 0.02, 5, { cap: false });
    if (R.chance(0.7)) M.beam(at(p, 0.06), at(q, 0.06), 0.008, 0.07, { soft: 0.1 });
  },
  gap(W, J, p, q, out) {
    const { T, R } = W, M = W.at(p[0], p[2]);
    if (!R.chance(0.7)) return;
    // torn off, and bent outward
    const a = [p[0], p[1] + 1, p[2]], d = v3.sub(q, p);
    M.paint(T.iron, 1);
    M.tube([a, v3.add(v3.add(a, d, 0.25), out, 0.12), v3.add(v3.add(v3.add(a, d, 0.42), out, 0.5), [0, -R.rnd(0.2, 0.7), 0])], [0.03, 0.03, 0.022], 5);
  },
  legs(W, J, e, feet) {
    const { T, R } = W, y = J.y, M = W.at(e.x, e.z);
    const top = [-1, 1].map(g => v3.add([e.x, e.y - 0.38, e.z], e.S, -g * (e.w - 0.02)));
    this.girder(M, v3.add([e.x, e.y - 0.5, e.z], e.S, -e.w - 0.25), v3.add([e.x, e.y - 0.5, e.z], e.S, e.w + 0.25), 0.12, 0.09, 1, T);
    feet.forEach((f, i) => f && this.column(W, M, top[i], f, y.lattice ? 0.2 : 0.15, y.lattice));
    if (y.lamp && R.chance(0.5)) hungLamp(W, v3.add([e.x, e.y - 0.6, e.z], e.S, (R.chance(0.5) ? 1 : -1) * (e.w + 0.18)), 0.4);
    if (feet[0] && feet[1] && e.w < 2.4) {
      const h = e.y - max(feet[0][1], feet[1][1]);
      for (let u = 1.2; u < h - 1.5; u += 3.6) {
        const at = (g, d) => v3.mix(top[g], feet[g], sat(d / (top[g][1] - feet[g][1])));
        M.paint(T.iron, R.rnd(0.75, 1));
        M.tube([at(0, u), at(1, min(h - 0.3, u + 2.8))], 0.022, 4, { cap: false });
        M.far(() => M.beam(at(0, u), at(1, min(h - 0.3, u + 2.8)), 0.022, 0.022, { no: 'e', soft: 0 }));
        M.tube([at(1, u), at(0, min(h - 0.3, u + 2.8))], 0.022, 4, { cap: false });
      }
    }
    return feet;
  },
  column(W, M, top, foot, r, lattice) {
    const { T, R } = W, h = top[1] - foot[1], x = foot[0], z = foot[2];
    M.paint(T.pale, 0.7);
    M.box([x, foot[1] + 0.05, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], [r + 0.2, 0.32, r + 0.2], { jit: 0.03, taper: 0.8 });
    if (lattice) {
      M.paint(T.iron, R.rnd(0.85, 1.1));
      const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + a * r, z + b * r]);
      for (const p of c) M.beam([p[0], foot[1], p[1]], [p[0], top[1], p[1]], 0.032, 0.032, { soft: 0.12, no: 'e' });
      const n = max(1, Math.round(h / (r * 4.4)));
      for (let k = 0; k < n; k++) for (let j = 0; j < 4; j++) {
        const p = c[j], q = c[(j + 1) % 4], a = foot[1] + (k / n) * h, b = foot[1] + ((k + 1) / n) * h, s = (k + j) & 1;
        M.beam([(s ? q : p)[0], a, (s ? q : p)[1]], [(s ? p : q)[0], b, (s ? p : q)[1]], 0.007, 0.024, { soft: 0, no: 'e' });
      }
    } else {
      M.paint(T.iron, R.rnd(0.85, 1.1));
      M.tube([[x, foot[1], z], [x, top[1], z]], r, 9, { cap: false, ao: [0.7, 1] });
      for (let y = foot[1] + 1.8; y < top[1] - 0.5; y += 2.4) M.tube([[x, y, z], [x, y + 0.12, z]], r * 1.22, 9);
    }
    M.far(() => (M.paint(T.iron, 0.85), M.beam([x, foot[1], z], top, r * 0.8, r * 0.8, { no: 'e', soft: 0 })));
    W.solid(x, z, r + 0.12, foot[1], top[1], 'iron');
  },
  slab(W, J) {
    const { T, R } = W, y = J.y, [cx, cz, h, yaw] = J.at, A = [sin(yaw), 0, cos(yaw)], B = [cos(yaw), 0, -sin(yaw)], M = W.at(cx, cz);
    let lo = 1e9, hi = -1e9;
    for (const p of J.ring) {
      const u = (p[0] - cx) * A[0] + (p[1] - cz) * A[2];
      lo = min(lo, u);
      hi = max(hi, u);
    }
    const n = max(1, Math.round((hi - lo) / 1.2));
    for (let i = 0; i < n; i++) {
      const u = lo + ((i + 0.5) / n) * (hi - lo), d = (hi - lo) / n / 2 - 0.008;
      for (const [v0, v1] of W.chords(J, cx + A[0] * u, cz + A[2] * u, B)) {
        const m = max(1, Math.round((v1 - v0) / 1.5));
        for (let k = 0; k < m; k++) {
          const v = lerp(v0, v1, (k + 0.5) / m), e = (v1 - v0) / m / 2 - 0.008, c = [cx + A[0] * u + B[0] * v, h - 0.014, cz + A[2] * u + B[2] * v];
          M.paint(T.iron, R.rnd(0.75, 1.35));
          if (y.mesh && (i + k) % 3 === 1) {
            for (let j = -4; j <= 4; j++) M.box([c[0] + A[0] * d * j * 0.23, h - 0.02, c[2] + A[2] * d * j * 0.23], A, B, [0, 1, 0], [0.014, e, 0.018], { soft: 0.1, no: 'e' });
            for (const j of [-0.95, 0, 0.95]) M.box([c[0] + B[0] * e * j, h - 0.024, c[2] + B[2] * e * j], B, A, [0, 1, 0], [0.016, d, 0.02], { soft: 0.1 });
          } else {
            M.box(c, A, B, [0, 1, 0], [d, e, 0.014], { soft: 0.12, jit: 0.003 });
            for (const a of [-1, 1]) for (const b of [-1, -0.33, 0.33, 1]) this.rivet(M, v3.add(v3.add([c[0], h, c[2]], A, a * (d - 0.06)), B, b * (e - 0.06)), [0, 1, 0]);
          }
        }
        this.girder(M, [cx + A[0] * (u - d) + B[0] * v0, h - 0.17, cz + A[2] * (u - d) + B[2] * v0], [cx + A[0] * (u - d) + B[0] * v1, h - 0.17, cz + A[2] * (u - d) + B[2] * v1], 0.11, 0.06, 0.9, T);
      }
    }
    const N = J.ring.length;
    for (let i = 0; i < N; i++) {
      const p = J.ring[i], q = J.ring[(i + 1) % N];
      this.girder(M, [p[0], h - 0.18, p[1]], [q[0], h - 0.18, q[1]], 0.16, 0.07, 1.05, T);
    }
    M.far(() => (M.paint(T.iron, 0.95), M.plate(W.faceUp(J.ring), h, 0.3)));
    if (J.hung) return;
    for (const p of N > 4 ? J.ring.filter((_, i) => i % 3 === 0) : J.ring) {
      const a = [lerp(p[0], cx, 0.07), h - 0.3, lerp(p[1], cz, 0.07)], f = W.foot(J, a[0], a[2], a[1], 30);
      if (f) this.column(W, M, a, f, y.lattice ? 0.2 : 0.15, y.lattice);
    }
    if (y.lamp) hungLamp(W, [cx + A[0] * 0.4, h - 0.3, cz + A[2] * 0.4], 0.5);
  },
};

// ═════════ hull: ships that went down and were left where they lay across something. One walks along their decks, between their ribs ═════════
// where a rib goes, seen along the ship: from the keel (t = 0) round the bilge (0.55) to the rail (1). [out from the middle, up from the deck]
const ribAt = (w, y, t) => (t < 0.55 ? [(w + 0.1) * sin((t / 0.55) * 1.45) * 1.0, -y.belly + (y.belly - 0.16) * (1 - cos((t / 0.55) * 1.52))] : [w + 0.1 + y.flare * ((t - 0.55) / 0.45), -0.16 + (y.tall + 0.16) * ((t - 0.55) / 0.45)]);
CRAFT.hull = {
  ...CRAFT.plank,
  reach: 3.6,
  rung: 1.8,
  keeps: 0.85,
  railH: 1.1,
  railR: 0.08,
  style(J, R) {
    return { ...CRAFT.plank.style(J, R), belly: R.rnd(0.9, 1.35), tall: R.rnd(1.05, 1.5), flare: R.rnd(0.12, 0.42), strake: R.rnd(0.2, 0.26), left: R.rnd(0.55, 0.9), rib: R.rnd(0.78, 1.0), lane: R.rnd(0.17, 0.23), rail: 'hull', log: true, lamp: R.chance(0.7), weed: R.rnd(0.6, 1.5) };
  },
  rib(W, M, q, g, y, t0, t1, thick = 1) {
    const { T, R } = W, n = max(1, Math.round((t1 - t0) / 0.27));
    M.paint(T.dark, R.rnd(0.95, 1.35), T.green, R.chance(0.4) ? 0.3 : 0);
    let p = null;
    for (let k = 0; k <= n; k++) {
      const t = lerp(t0, t1, k / n), [o, u] = ribAt(q.w, y, t), c = [q.x + q.S[0] * g * o, q.y + u, q.z + q.S[2] * g * o];
      if (p) M.beam(p, c, 0.05 * thick, 0.075 * thick * (1.15 - 0.4 * t), { up: q.F, jit: 0.006, ao: [0.9, 0.8, 0.55], no: k < n ? 'e' : '' });
      p = c;
    }
    return p;
  },
  way(W, J, a, b, i) {
    const { T, R } = W, y = J.y, M = W.at((a.x + b.x) / 2, (a.z + b.z) / 2), l = b.s - a.s;
    if (J.steps(a)) this.steps(W, J, a, b, M);
    else {
      // boards run the way of the ship, joined anywhere
      const n = max(3, Math.round((2 * a.w) / y.lane));
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) / n) * 2 - 1, at = t => { const q = W.on(a, b, t); return v3.add([q.x, q.y - 0.032, q.z], q.S, u * q.w); };
        let t = 0;
        const cut = R.chance(0.45) ? R.rnd(0.25, 0.75) : 1;
        for (const e of cut < 1 ? [cut, 1] : [1]) {
          if (!R.chance(y.miss * 0.7) || l < 1) {
            const c = R.next();
            M.paint(c < 0.55 ? T.wood : c < 0.85 ? T.worn : T.dark, R.rnd(0.7, 1.18), T.green, R.chance(0.3) ? R.rnd(0.1, 0.4) : 0);
            const p = at(t), q = at(e), d = v3.norm(v3.sub(q, p));
            M.beam(v3.add(p, d, 0.004), v3.add(q, d, -0.004), a.w / n - 0.006, 0.032, { jit: 0.005, end: 0.75, ao: [1, 0.85, 0.68] });
          }
          t = e;
        }
      }
    }
    // the ribs below, the keel, and what is left of the planking
    const m = max(1, Math.round(l / y.rib));
    for (let k = 0; k < m; k++) {
      const q = W.on(a, b, (k + 0.5) / m);
      for (const g of [-1, 1]) this.rib(W, M, q, g, y, 0.04, 0.56);
      M.paint(T.dark, 0.85);
      M.beam(v3.add([q.x, q.y - 0.13, q.z], q.S, -q.w - 0.05), v3.add([q.x, q.y - 0.13, q.z], q.S, q.w + 0.05), 0.045, 0.065, { ao: [0.7, 0.8, 0.68] });
    }
    M.paint(T.dark, R.rnd(0.9, 1.1), T.green, 0.25);
    M.beam([a.x, a.y - y.belly - 0.08, a.z], [b.x, b.y - y.belly - 0.08, b.z], 0.09, 0.17, { jit: 0.012, ao: [0.7, 0.9, 0.8] });
    const N = max(4, Math.round((y.belly + a.w) / y.strake));
    for (const g of [-1, 1]) for (let k = 0; k < N; k++) {
      if (!R.chance(y.left) && k > 0) continue;
      const t = 0.05 + ((k + 0.5) / N) * 0.51, [o, u] = ribAt(a.w, y, t), [o1, u1] = ribAt(a.w, y, t + 0.02), d = hypot(o1 - o, u1 - u), nx = (u1 - u) / d, ny = -(o1 - o) / d,
        half = R.chance(0.2) ? R.rnd(0.2, 0.7) : 1, s0 = R.chance(0.5) ? 0 : 1 - half, off = 0.085 + 0.018 * (k & 1),
        at = (e, more) => v3.add([e.x + e.S[0] * g * (o + nx * off), e.y + u + ny * off, e.z + e.S[2] * g * (o + nx * off)], e.F, more), p = at(W.on(a, b, s0), 0.01), q = at(W.on(a, b, s0 + half), -0.01), S = a.S;
      M.paint(R.chance(0.7) ? T.wood : T.dark, R.rnd(0.65, 1.05), T.green, R.chance(0.5) ? R.rnd(0.15, 0.5) : 0);
      M.beam(p, q, ((y.belly + a.w) * 0.62) / N + 0.012, 0.018, { up: [S[0] * g * nx, ny, S[2] * g * nx], jit: 0.008, end: 0.7, ao: [0.8, 0.85, 0.7] });
    }
    for (let s = R.rnd(0.2, 1.2); s < l; s += R.rnd(0.5, 1.5) / y.weed) {
      const q = W.on(a, b, s / l), g = R.chance(0.5) ? 1 : -1, [o, u] = ribAt(q.w, y, R.rnd(0.12, 0.5));
      M.paint(T.weed, R.rnd(0.7, 1.4));
      fringe(M, [q.x + q.S[0] * g * (o + 0.1), q.y + u, q.z + q.S[2] * g * (o + 0.1)], [q.S[0] * g, 0, q.S[2] * g], R.rnd(0.3, 1.3), R.rnd(0.03, 0.07));
    }
    M.far(() => {
      const m = W.on(a, b, 0.5);
      M.paint(T.wood, 0.8);
      M.box([m.x, m.y - 0.05, m.z], m.F, m.S, m.U, [l / 2, m.w, 0.05]);
      M.paint(T.dark, 0.9);
      M.box([m.x, m.y - y.belly * 0.45, m.z], m.F, m.S, m.U, [l / 2, m.w * 0.72, y.belly * 0.45], {});
    });
  },
  rail(W, J, p, q, out, first) {
    const { T, R } = W, y = J.y, M = W.at(p[0], p[2]), F = v3.norm([q[0] - p[0], 0, q[2] - p[2]]), l = v3.len(v3.sub(q, p)), up = (e, t) => [e[0] + out[0] * (0.1 + y.flare * t), e[1] + y.tall * t, e[2] + out[2] * (0.1 + y.flare * t)];
    const n = max(1, Math.round(l / y.rib));
    for (let k = first ? 0 : 1; k <= n; k++) {
      const e = v3.mix(p, q, k / n), h = R.chance(0.16) ? R.rnd(0.35, 0.8) : R.rnd(1, 1.35);
      M.paint(T.dark, R.rnd(0.95, 1.4), T.green, R.chance(0.3) ? 0.25 : 0);
      M.beam(up(e, -0.2), up(e, h), 0.05, 0.07, { up: F, jit: 0.008, taper: h < 0.9 ? 0.55 : 0.85 });
    }
    M.paint(T.wood, R.rnd(0.8, 1.15));
    M.beam(up(p, 0.98), up(q, 0.98), 0.075, 0.032, { jit: 0.008 });
    for (const t of [0.12, 0.3, 0.62]) if (R.chance(y.left * 0.8)) {
      M.paint(R.chance(0.7) ? T.wood : T.dark, R.rnd(0.65, 1.05), T.green, R.chance(0.4) ? 0.3 : 0);
      M.beam(v3.add(up(p, t), out, 0.07), v3.add(up(q, t), out, 0.07), y.strake * 0.46, 0.016, { up: out, jit: 0.008, end: 0.75 });
    }
  },
  gap(W, J, p, q, out) {
    const { T, R } = W, y = J.y, M = W.at(p[0], p[2]), F = v3.norm([q[0] - p[0], 0, q[2] - p[2]]);
    for (let k = 0; k < 2; k++) if (R.chance(0.75)) {
      const e = v3.mix(p, q, (k + 0.5) / 2), h = R.rnd(0.1, 0.5);
      M.paint(T.dark, R.rnd(0.95, 1.3));
      M.beam([e[0] + out[0] * 0.08, e[1] - 0.2, e[2] + out[2] * 0.08], [e[0] + out[0] * (0.1 + y.flare * h), e[1] + y.tall * h, e[2] + out[2] * (0.1 + y.flare * h)], 0.05, 0.07, { up: F, taper: 0.4, jit: 0.01 });
    }
  },
  legs(W, J, e, feet) {
    // shored up like a ship on the stocks: a stack of blocks under the keel, and props against the bilge
    const { T, R } = W, y = J.y, M = W.at(e.x, e.z), k = e.y - y.belly - 0.24, g0 = W.land(e.x, e.z), F = v3.norm([e.F[0], 0, e.F[2]]);
    const mid = W.foot(J, e.x, e.z, k);
    if (mid && k - g0 < 3.2) for (let h = g0 - 0.2, i = 0; h < k - 0.05; h += 0.26, i++) {
      M.paint(T.dark, R.rnd(0.8, 1.15), T.green, 0.2);
      const d = i & 1 ? e.S : F;
      M.beam(v3.add([e.x, min(k - 0.13, h + 0.13), e.z], d, -0.45), v3.add([e.x, min(k - 0.13, h + 0.13), e.z], d, 0.45), 0.13, 0.13, { jit: 0.015 });
      if (!i) W.solid(e.x, e.z, 0.45, g0, k, 'wood');
    }
    else if (mid) W.post([e.x, k, e.z], mid, 0.17, { log: true, mat: T.dark });
    [-1, 1].forEach((g, i) => {
      const [o, u] = ribAt(e.w, y, 0.42), top = [e.x - e.S[0] * g * o, e.y + u, e.z - e.S[2] * g * o], out = min(1.7, (e.y - g0) * 0.32), f = W.foot(J, top[0] - e.S[0] * g * out, top[2] - e.S[2] * g * out, top[1]);
      if (f) W.post(top, f, 0.1, { log: true, mat: T.dark });
    });
    if (y.lamp && R.chance(0.45)) hungLamp(W, v3.add([e.x, e.y - 0.5, e.z], e.S, (R.chance(0.5) ? 1 : -1) * (e.w + 0.32)), 0.45);
    return feet;
  },
};
CRAFT.hull.steps = CRAFT.plank.steps;

// ═════════ root: what grows across, and what is woven into it. For the forest ═════════
CRAFT.root = {
  ...CRAFT.plank,
  reach: 4.2,
  rung: 1.5,
  keeps: 0.8,
  style(J, R) {
    return { ...CRAFT.plank.style(J, R), stems: R.int(2, 3), thick: R.rnd(0.13, 0.22), wind: R.rnd(0.12, 0.3), pace: R.rnd(0.5, 0.95), weave: R.rnd(0.2, 0.3), mat: R.rnd(0.35, 0.8), ph: R.rnd(0, 9), log: true, rail: 'root', weed: R.rnd(1.2, 2.6), lamp: R.chance(0.5), high: R.rnd(0.85, 1.1) };
  },
  bark(W, k = 1) {
    return W.at(0, 0) && W.R.chance(0.75) ? [W.T.dark, W.R.rnd(1, 1.5) * k] : [W.T.weed, W.R.rnd(0.7, 1) * k];
  },
  way(W, J, a, b) {
    const { T, R } = W, y = J.y, M = W.at((a.x + b.x) / 2, (a.z + b.z) / 2), l = b.s - a.s, st = J.steps(a), n = max(2, Math.round(l / 1.1));
    for (let k = 0; k < y.stems; k++) {
      const P = [];
      for (let i = 0; i <= n; i++) {
        const q = W.on(a, b, i / n), h = q.s * y.pace + y.ph + k * 2.1, u = ((y.stems > 1 ? k / (y.stems - 1) : 0.5) * 2 - 1) * (q.w - 0.12) + sin(h) * y.wind;
        P.push(v3.add([q.x, q.y - 0.06 - y.thick + cos(h * 1.3) * 0.045, q.z], q.S, u));
      }
      M.paint(T.dark, R.rnd(1.05, 1.5), T.green, 0.15);
      M.tube(P, P.map(() => y.thick * R.rnd(0.85, 1.12)), 7, { cap: false, lump: 0.06, ao: 0.85 });
    }
    // rungs woven through, and leaves trodden flat over them
    const rise = b.y - a.y, m = st ? max(1, Math.round(abs(rise) / 0.2)) : max(1, Math.round(l / y.weave));
    for (let i = 0; i < m; i++) {
      const q = W.on(a, b, (i + 0.5) / m), r = R.rnd(0.032, 0.055), yaw = R.rnd(-0.14, 0.14), h = st ? a.y + (rise * (rise > 0 ? i + 1 : i)) / m : q.y, e = q.w + R.rnd(0, 0.22), S = [q.S[0] + q.F[0] * yaw, 0, q.S[2] + q.F[2] * yaw], c = [q.x, h - r, q.z];
      if (!st && R.chance(0.04)) continue;
      M.paint(R.chance(0.7) ? T.dark : T.wood, R.rnd(1, 1.6), T.green, 0.12);
      M.tube([v3.add(c, S, -e), v3.add(v3.add(c, S, R.rnd(-0.3, 0.3)), [0, R.rnd(-0.02, 0.012), 0]), v3.add(c, S, e)], [r * 0.8, r, r * 0.7], 5, { lump: 0.1, ao: [0.75, 1, 0.75] });
      if (st) M.tube([v3.add(v3.add(c, q.F, 0.09), S, -e * 0.95), v3.add(v3.add(c, q.F, 0.09), S, e * 0.95)], r * 0.9, 5, { lump: 0.1 });
    }
    if (!st) for (let s = R.rnd(0, 0.5); s < l - 0.3; s += R.rnd(0.35, 0.8)) if (R.chance(y.mat)) {
      const q = W.on(a, b, s / l), u = R.rnd(-0.55, 0.55) * q.w, w = R.rnd(0.35, 0.8), d = R.rnd(0.3, 0.6), k = R.int(5, 7), o = R.rnd(0, TAU), c = v3.add([q.x, q.y, q.z], q.S, u), pts = [];
      for (let i = 0; i < k; i++) {
        const g = -(i / k) * TAU + o, x = cos(g) * w * R.rnd(0.75, 1.1), z = sin(g) * d * R.rnd(0.75, 1.1);
        pts.push([c[0] + q.S[0] * x + q.F[0] * z, c[2] + q.S[2] * x + q.F[2] * z]);
      }
      const G = (b.y - a.y) / l, f = v3.norm([b.x - a.x, 0, b.z - a.z]);
      M.paint(R.chance(0.6) ? T.green : T.weed, R.rnd(0.55, 1.05), T.dark, 0.3);
      M.plate(W.faceUp(pts), (x, z) => c[1] + 0.004 + ((x - c[0]) * f[0] + (z - c[2]) * f[2]) * G, 0.03, { no: 'b' });
    }
    for (let s = R.rnd(0.1, 0.6); s < l; s += R.rnd(0.4, 1.3) / y.weed) {
      const q = W.on(a, b, s / l), g = R.chance(0.5) ? 1 : -1;
      M.paint(T.weed, R.rnd(0.75, 1.7));
      fringe(M, v3.add([q.x, q.y - 0.1, q.z], q.S, g * (q.w + R.rnd(-0.1, 0.12))), [q.S[0] * g, 0, q.S[2] * g], R.rnd(0.35, 2.1), R.rnd(0.03, 0.09));
    }
    M.far(() => {
      const m = W.on(a, b, 0.5);
      M.paint(T.dark, 1.2);
      M.box([m.x, m.y - 0.14, m.z], m.F, m.S, m.U, [hypot(l, b.y - a.y) / 2, m.w + 0.05, 0.13]);
    });
  },
  rail(W, J, p, q, out, first) {
    const { T, R } = W, M = W.at(p[0], p[2]), h = J.y.high, at = (e, u, o = 0.05) => [e[0] + out[0] * o, e[1] + u, e[2] + out[2] * o];
    const post = e => {
      M.paint(T.dark, R.rnd(1.1, 1.6));
      M.tube([at(e, -0.25), at(e, h * 0.5, R.rnd(0, 0.2)), at(e, h * R.rnd(1, 1.25), R.rnd(0.02, 0.28))], [0.05, 0.042, 0.022], 5, { lump: 0.1 });
    };
    if (first) post(p);
    post(q);
    for (const [u, r] of [[0.96, 0.034], [0.5, 0.024]]) {
      const m = v3.mix(p, q, R.rnd(0.35, 0.65));
      M.paint(R.chance(0.6) ? T.dark : T.rope, R.rnd(1, 1.5));
      M.tube([at(p, h * u, 0.09), at(m, h * u - R.rnd(0.02, 0.16), R.rnd(0.02, 0.2)), at(q, h * u, 0.09)], r, 5, { cap: false, lump: 0.1 });
    }
    if (R.chance(0.5)) {
      M.paint(T.weed, R.rnd(0.8, 1.7));
      const m = v3.mix(p, q, R.rnd(0.2, 0.8));
      fringe(M, at(m, h * 0.92, 0.1), out, R.rnd(0.2, 0.7), 0.06);
    }
  },
  gap() {},
  legs(W, J, e, feet) {
    const { T, R } = W, y = J.y, M = W.at(e.x, e.z);
    feet.forEach((f, i) => {
      const g = i ? 1 : -1, top = v3.add([e.x, e.y - 0.2, e.z], e.S, -g * (e.w - 0.1));
      if (!f) return;
      // a stem that comes up out of the ground, bends, and is part of the way from there on
      const o = R.rnd(0.2, 0.9), x = f[0] - e.S[0] * g * o + R.rnd(-0.3, 0.3), z = f[2] - e.S[2] * g * o + R.rnd(-0.3, 0.3), l = W.land(x, z), h = top[1] - l;
      if (h < 0.5 || h > 26) return;
      M.paint(T.dark, R.rnd(1.05, 1.5), T.green, 0.2);
      M.tube([[x, l - 0.4, z], [x + R.rnd(-0.12, 0.12), l + h * 0.3, z + R.rnd(-0.12, 0.12)], [lerp(x, top[0], 0.4), l + h * 0.7, lerp(z, top[2], 0.4)], top], [0.23, 0.16, 0.145, 0.12], 7, { lump: 0.08, ao: [0.6, 1, 1, 0.75] });
      for (let k = 0; k < 3; k++) {
        const a = R.rnd(0, TAU), d = R.rnd(0.5, 1.1), u = x + sin(a) * d, v = z + cos(a) * d;
        M.tube([[x, l + 0.35, z], [lerp(x, u, 0.55), max(l, W.land(lerp(x, u, 0.55), lerp(z, v, 0.55))) + 0.14, lerp(z, v, 0.55)], [u, W.land(u, v) - 0.1, v]], [0.12, 0.08, 0.03], 5, { cap: false, lump: 0.1, ao: 0.8 });
      }
      M.far(() => (M.paint(T.dark, 1.2), M.beam([x, l, z], top, 0.13, 0.13, { no: 'e', soft: 0 })));
      W.solid(x, z, 0.24, l, top[1], 'leather');
      if (h > 3 && R.chance(0.6)) {
        M.paint(T.weed, R.rnd(0.8, 1.7));
        fringe(M, [lerp(x, top[0], 0.3), l + h * R.rnd(0.4, 0.8), lerp(z, top[2], 0.3)], [sin(k_(R)), 0, cos(k_(R))], R.rnd(0.6, 2), 0.09);
      }
    });
    if (y.lamp && R.chance(0.4)) hungLamp(W, v3.add([e.x, e.y - 0.2, e.z], e.S, (R.chance(0.5) ? 1 : -1) * e.w), R.rnd(0.5, 1.1));
    return feet;
  },
  // where nothing holds it from below it hangs from the canopy
  span(W, J, s0, s1) {
    const { T, R } = W, y = J.y;
    for (let s = s0 + 2.2; s < s1 - 1.6; s += 3.4) {
      const bay = J.bays.find(([a, b]) => s >= a.s && s <= b.s);
      if (!bay) continue;
      const q = W.on(bay[0], bay[1], (s - bay[0].s) / (bay[1].s - bay[0].s)), M = W.at(q.x, q.z);
      for (const g of [-1, 1]) {
        const p = v3.add([q.x, q.y - 0.12, q.z], q.S, g * (q.w + 0.02)), h = R.rnd(9, 13), o = R.rnd(-0.4, 0.9) * g;
        M.paint(R.chance(0.6) ? T.dark : T.rope, R.rnd(1, 1.4));
        M.tube([p, v3.add(v3.add(p, q.S, o * 0.2), [0, h * 0.3, 0]), v3.add(v3.add(p, q.S, o), [0, h, 0])], [0.045, 0.036, 0.05], 5, { cap: false, lump: 0.08 });
      }
    }
  },
  slab(W, J) {
    const { T, R } = W, y = J.y, [cx, cz, h, yaw] = J.at, M = W.at(cx, cz), A = [sin(yaw), 0, cos(yaw)], B = [cos(yaw), 0, -sin(yaw)];
    // stems laid side by side, tied down round the edge, leaves on top
    let lo = 1e9, hi = -1e9;
    for (const p of J.ring) {
      const u = (p[0] - cx) * A[0] + (p[1] - cz) * A[2];
      lo = min(lo, u);
      hi = max(hi, u);
    }
    for (let u = lo + 0.08; u < hi; u += R.rnd(0.15, 0.24)) for (const [v0, v1] of W.chords(J, cx + A[0] * u, cz + A[2] * u, B)) {
      const r = R.rnd(0.055, 0.085), at = v => [cx + A[0] * u + B[0] * v, h - r + R.rnd(-0.012, 0.004), cz + A[2] * u + B[2] * v];
      M.paint(R.chance(0.65) ? T.dark : T.wood, R.rnd(1, 1.6), T.green, 0.15);
      M.tube([at(v0 - R.rnd(0, 0.25)), at((v0 + v1) / 2), at(v1 + R.rnd(0, 0.25))], [r * 0.85, r, r * 0.8], 5, { lump: 0.08 });
    }
    for (let i = 0; i < J.ring.length; i++) {
      const p = J.ring[i], q = J.ring[(i + 1) % J.ring.length];
      M.paint(T.dark, R.rnd(1.1, 1.5));
      M.tube([[p[0], h - 0.16, p[1]], [(p[0] + q[0]) / 2, h - 0.2, (p[1] + q[1]) / 2], [q[0], h - 0.16, q[1]]], [0.12, 0.13, 0.12], 6, { lump: 0.08, ao: 0.8 });
      for (let k = 0; k < 3; k++) if (R.chance(0.8)) {
        const t = R.next(), o = v3.norm([lerp(p[0], q[0], t) - cx, 0, lerp(p[1], q[1], t) - cz]);
        M.paint(T.weed, R.rnd(0.75, 1.7));
        fringe(M, [lerp(p[0], q[0], t), h - 0.1, lerp(p[1], q[1], t)], o, R.rnd(0.4, 2.2), R.rnd(0.04, 0.09));
      }
    }
    const area = (J.o.r || (J.o.w + J.o.d) / 2) ** 2 * 3;
    for (let i = 0; i < area * 1.1 * y.mat; i++) {
      const a = R.rnd(0, TAU), d = sqrt(R.next()) * (J.o.r || min(J.o.w, J.o.d)) * 0.82, x = cx + sin(a) * d, z = cz + cos(a) * d, k = R.int(5, 7), w = R.rnd(0.3, 0.65), pts = [];
      if (!J.own.some(q => dkWithin(q.e, x, z, -0.5))) continue;
      for (let j = 0; j < k; j++) pts.push([x + cos((j / k) * TAU) * w * R.rnd(0.7, 1.1), z + sin((j / k) * TAU) * w * R.rnd(0.7, 1.1)]);
      M.paint(R.chance(0.6) ? T.green : T.weed, R.rnd(0.55, 1.05), T.dark, 0.3);
      M.plate(W.faceUp(pts), h + 0.004 + i * 0.0004, 0.03, { no: 'b' });
    }
    M.far(() => (M.paint(T.dark, 1.2), M.plate(W.faceUp(J.ring), h, 0.25)));
    if (J.hung) return;
    const N = J.ring.length;
    (N > 4 ? J.ring.filter((_, i) => i % 3 === 0) : J.ring).forEach(p => {
      const a = [lerp(p[0], cx, 0.1), h - 0.2, lerp(p[1], cz, 0.1)], f = W.foot(J, a[0], a[2], a[1]), o = v3.norm([p[0] - cx, 0, p[1] - cz]);
      if (f) this.legs(W, { ...J, y: { ...y, lamp: false } }, { x: a[0], y: h, z: a[2], S: o, w: 0.1, F: A }, [f, null]);
    });
    if (y.lamp) hungLamp(W, [cx + A[0] * 0.5, h - 0.2, cz + A[2] * 0.5], 0.8);
  },
};
const k_ = R => R.rnd(0, TAU);

// ═════════ bone: something very long died here, and it carries ═════════
CRAFT.bone = {
  ...CRAFT.plank,
  reach: 4,
  rung: 1.6,
  keeps: 0.8,
  railH: 1.1,
  style(J, R) {
    return { ...CRAFT.plank.style(J, R), body: R.rnd(0.18, 0.26), pace: R.rnd(0.46, 0.6), tall: R.rnd(1.1, 1.75), curl: R.rnd(0.1, 0.35), drift: R.rnd(0.2, 0.5), rail: 'bone', log: true, weed: R.rnd(0.3, 1), belly: 0.5, flare: R.rnd(0.2, 0.45) };
  },
  way(W, J, a, b) {
    const { T, R } = W, y = J.y, M = W.at((a.x + b.x) / 2, (a.z + b.z) / 2), l = b.s - a.s, st = J.steps(a), rise = b.y - a.y, m = st ? max(1, Math.round(abs(rise) / 0.2)) : max(1, Math.round(l / 0.27));
    // the treads: ribs split along, and boards where those ran out
    for (let i = 0; i < m; i++) {
      const q = W.on(a, b, (i + 0.5) / m), h = st ? a.y + (rise * (rise > 0 ? i + 1 : i)) / m : q.y, board = R.chance(y.drift), e = q.w + R.rnd(-0.04, 0.16), U = st ? [0, 1, 0] : q.U, F = v3.norm(v3.cross(q.S, U)), c = v3.add([q.x, h, q.z], U, -0.035);
      if (!st && R.chance(y.miss * 0.7)) continue;
      M.paint(board ? T.worn : T.bone, R.rnd(0.72, 1.15), T.green, R.chance(0.3) ? 0.3 : 0);
      for (const g of [-1, 1]) M.box(v3.add(v3.add(c, q.S, (g * e) / 2), U, board ? 0 : -0.006), F, v3.norm(v3.add(q.S, U, -g * (board ? 0 : 0.045))), U, [(st ? l / m / 2 + 0.03 : l / m / 2) - 0.012, e / 2, 0.034], { jit: 0.008, taper: g > 0 && !board ? 0.8 : 1, soft: 0.4, end: 0.85 });
    }
    // the spine it lies on
    const n = max(1, Math.round(l / y.pace));
    for (let i = 0; i < n; i++) {
      const q = W.on(a, b, (i + 0.5) / n), c = v3.add([q.x, q.y, q.z], q.U, -0.12 - y.body), h = l / n / 2;
      M.paint(T.bone, R.rnd(0.78, 1.05), T.green, R.chance(0.35) ? 0.25 : 0);
      M.tube([v3.add(c, q.F, -h * 0.9), v3.add(c, q.F, -h * 0.45), v3.add(c, q.F, h * 0.45), v3.add(c, q.F, h * 0.9)], [y.body * 1.05, y.body * 0.78, y.body * 0.78, y.body * 1.05], 8, { ao: 0.85, lump: 0.03 });
      M.box(v3.add(c, q.U, -y.body * 1.5), q.S, q.U, q.F, [0.035, y.body * 0.75, h * 0.4], { taper: 1.2, soft: 0.4 });
      for (const g of [-1, 1]) M.box(v3.add(v3.add(c, q.S, g * y.body * 1.5), q.U, 0.05), q.F, v3.norm(v3.add(q.S, q.U, 0.25 * g)), v3.cross(q.F, v3.norm(v3.add(q.S, q.U, 0.25 * g))), [h * 0.32, y.body * 0.9, 0.035], { soft: 0.4 });
    }
    M.far(() => {
      const m = W.on(a, b, 0.5);
      M.paint(T.bone, 0.85);
      M.box([m.x, m.y - 0.06, m.z], m.F, m.S, m.U, [hypot(l, rise) / 2, m.w, 0.05]);
      M.box(v3.add([m.x, m.y, m.z], m.U, -0.12 - y.body), m.F, m.S, m.U, [hypot(l, rise) / 2, y.body, y.body]);
    });
  },
  rail(W, J, p, q, out, first) {
    const { T, R } = W, y = J.y, M = W.at(p[0], p[2]), l = v3.len(v3.sub(q, p)), n = max(2, Math.round(l / 0.75)), F = v3.norm(v3.sub(q, p));
    const T0 = [];
    for (let k = first ? 0 : 1; k <= n; k++) {
      const e = v3.mix(p, q, k / n), h = y.tall * (R.chance(0.14) ? R.rnd(0.3, 0.6) : R.rnd(0.85, 1.15)), at = (o, u) => [e[0] + out[0] * o, e[1] + u, e[2] + out[2] * o];
      M.paint(T.bone, R.rnd(0.78, 1.12), T.green, R.chance(0.25) ? 0.25 : 0);
      M.tube([at(-0.25, -0.24), at(0.08, -0.08), at(0.08 + y.flare, h * 0.5), at(0.08 + y.flare - y.curl, h)], [0.075, 0.07, 0.052, 0.018], 6, { lump: 0.05 });
      T0.push(at(0.08 + y.flare * 0.95, h * 0.5));
    }
    M.paint(T.rope, R.rnd(0.85, 1.15));
    for (let k = 0; k + 1 < T0.length; k++) if (R.chance(0.85)) M.rope(T0[k], T0[k + 1], 0.014, R.rnd(0.02, 0.1), 2, { n: 4 });
  },
  gap(W, J, p, q, out) {
    const { T, R } = W, M = W.at(p[0], p[2]), e = v3.mix(p, q, R.next()), h = R.rnd(0.15, 0.4);
    M.paint(T.bone, R.rnd(0.8, 1.05));
    M.tube([[e[0], e[1] - 0.2, e[2]], [e[0] + out[0] * 0.12, e[1] + h, e[2] + out[2] * 0.12]], [0.075, 0.055], 6, { lump: 0.1 });
  },
  legs(W, J, e, feet) {
    const { T, R } = W, M = W.at(e.x, e.z), y = J.y;
    // one great bone under the spine, or two at an angle
    const top = [e.x, e.y - 0.14 - y.body * 1.6, e.z], two = e.w > 1.2;
    for (const g of two ? [-1, 1] : [0]) {
      const x = e.x + e.S[0] * g * 0.9, z = e.z + e.S[2] * g * 0.9, f = W.foot(J, x, z, top[1]);
      if (!f) continue;
      const h = top[1] - f[1], b = [f[0], f[1] - 0.25, f[2]], at = t => v3.add(v3.mix(b, top, t), e.F, sin(t * PI) * R.rnd(-0.2, 0.2)), r = min(0.2, 0.1 + h * 0.018);
      M.paint(T.bone, R.rnd(0.78, 1.02), T.green, 0.2);
      M.tube([at(0), at(0.1), at(0.3), at(0.7), at(0.9), at(1)], [r * 1.5, r * 1.35, r * 0.85, r * 0.8, r * 1.3, r * 1.45], 8, { lump: 0.04, ao: [0.6, 0.8, 1, 1, 0.9, 0.7] });
      M.far(() => (M.paint(T.bone, 0.85), M.beam(b, top, r, r, { no: 'e', soft: 0 })));
      W.solid(f[0], f[2], r * 1.4 + 0.05, f[1], top[1], 'bone');
    }
    return feet;
  },
  slab(W, J) {
    CRAFT.plank.slab(W, { ...J, y: { ...J.y, lean: 0.06, cross: false } });
    const { T, R } = W, [cx, cz, h] = J.at, M = W.at(cx, cz);
    // ribs of the same beast stand round it
    if (!J.o.rail) return;
    for (const p of J.ring) if (R.chance(0.5)) {
      const o = v3.norm([p[0] - cx, 0, p[1] - cz]), t = R.rnd(1.8, 3);
      M.paint(T.bone, R.rnd(0.8, 1.1));
      M.tube([[p[0], h - 0.4, p[1]], [p[0] + o[0] * 0.45, h + t * 0.45, p[1] + o[2] * 0.45], [p[0] + o[0] * 0.25, h + t, p[1] + o[2] * 0.25]], [0.1, 0.08, 0.025], 6, { lump: 0.05 });
    }
  },
};
CRAFT.bone.steps = CRAFT.plank.steps;

// ═════════ walls: w { a, b, l, h, D the way it runs, N its face, top(s) how high it still stands, open(s, y) a door or a window } ═════════
const wallAt = (w, s, y, n = 0) => [w.a[0] + w.D[0] * s + w.N[0] * n, w.a[1] + y, w.a[2] + w.D[2] * s + w.N[2] * n];
const wallFar = (W, M, w, m) =>
  M.far(() => {
    M.paint(m, 0.85);
    const h = w.ruin ? (w.top(w.l * 0.2) + w.top(w.l * 0.8)) / 2 : w.h;
    let s = 0;
    for (const d of [...w.doors, [w.l, 0]]) {
      if (d[0] - d[1] - s > 0.1) M.box(wallAt(w, (s + d[0] - d[1]) / 2, h / 2), w.D, [0, 1, 0], w.N, [(d[0] - d[1] - s) / 2, h / 2, 0.12]);
      if (d[1] && h > 2.6) M.box(wallAt(w, d[0], (h + 2.35) / 2), w.D, [0, 1, 0], w.N, [d[1], (h - 2.35) / 2, 0.12]);
      s = d[0] + d[1];
    }
  });
CRAFT.stone.wall = function (W, w) {
  const { T, R } = W, M = W.at((w.a[0] + w.b[0]) / 2, (w.a[2] + w.b[2]) / 2), rows = Math.round(w.h / 0.52), rh = w.h / rows;
  for (let r = 0; r < rows; r++) {
    const y = (r + 0.5) * rh;
    let s = r & 1 ? 0 : -R.rnd(0.1, 0.5);
    while (s < w.l - 0.05) {
      let e = min(w.l, s + R.rnd(0.75, 1.45));
      if (w.l - e < 0.3) e = w.l;
      let p = max(0, s), q = e;
      s = e;
      // cut at doors and windows
      const mid = (p + q) / 2;
      if (w.open(mid, y)) {
        const c = [...w.doors, ...w.windows].find(d => abs(mid - d[0]) < d[1]);
        if (p < c[0] - c[1] - 0.12) q = c[0] - c[1];
        else if (q > c[0] + c[1] + 0.12) p = c[0] + c[1];
        else continue;
      } else {
        const c = [...w.doors.map(d => [...d, 0, 2.35]), ...w.windows.map(d => [...d, 1.1, 2.5])].find(d => y > d[2] && y < d[3] && q > d[0] - d[1] && p < d[0] + d[1]);
        if (c) mid < c[0] ? (q = c[0] - c[1]) : (p = c[0] + c[1]);
      }
      if (q - p < 0.08 || y > w.top((p + q) / 2) || (w.ruin && R.chance(0.03 * w.ruin * 3))) continue;
      this.block(W, M, wallAt(w, (p + q) / 2, y, R.rnd(-0.02, 0.02)), w.D, [0, 1, 0], w.N, [(q - p) / 2 - 0.006, rh / 2 - 0.005, 0.15]);
    }
  }
  // a long stone over every opening
  for (const d of [...w.doors, ...w.windows]) if (w.top(d[0]) > 2.7) this.block(W, M, wallAt(w, d[0], 2.5), w.D, [0, 1, 0], w.N, [d[1] + 0.25, 0.16, 0.18], 1.1);
  wallFar(W, M, w, T.stone);
};
CRAFT.plank.wall = function (W, w) {
  const { T, R } = W, M = W.at((w.a[0] + w.b[0]) / 2, (w.a[2] + w.b[2]) / 2), flat = this === CRAFT.hull || R.chance(0.4), bw = R.rnd(0.12, 0.19);
  const posts = [0, w.l];
  for (const d of w.doors) posts.push(d[0] - d[1] - 0.06, d[0] + d[1] + 0.06);
  for (let s = 2.1; s < w.l - 1.2; s += 2.1) if (!w.open(s, 1)) posts.push(s);
  for (const s of posts) {
    M.paint(T.dark, R.rnd(0.95, 1.25));
    M.beam(wallAt(w, s, -0.05), wallAt(w, s, w.top(clamp(s, 0, w.l)) + (w.ruin ? R.rnd(-0.1, 0.4) : 0)), 0.075, 0.075, { up: w.N, jit: 0.01 });
  }
  if (flat) {
    // laid one over the other, as on a boat
    const n = Math.round(w.h / (bw * 1.9));
    for (let r = 0; r < n; r++) {
      const y = ((r + 0.5) / n) * w.h;
      let s = 0;
      while (s < w.l - 0.05) {
        let e = min(w.l, s + R.rnd(1.6, 3));
        if (w.l - e < 0.5) e = w.l;
        for (const [p, q] of cutBy(w, s, e, y)) if (y < w.top((p + q) / 2) && !R.chance(0.05 + w.ruin * 0.2)) {
          M.paint(R.chance(0.6) ? T.wood : R.chance(0.5) ? T.worn : T.dark, R.rnd(0.65, 1.12), T.green, R.chance(0.35) ? R.rnd(0.1, 0.45) : 0);
          M.beam(wallAt(w, p, y, 0.085), wallAt(w, q, y, 0.085), w.h / n / 2 + 0.014, 0.017, { up: v3.norm([w.N[0], 0.12, w.N[2]]), jit: 0.007, end: 0.75 });
        }
        s = e;
      }
    }
  } else {
    const n = Math.round(w.l / (bw * 2));
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) / n) * w.l, t = min(w.h, w.top(s)) + (w.ruin ? R.rnd(-0.3, 0.15) : R.rnd(-0.03, 0.03));
      if (R.chance(0.04 + w.ruin * 0.15)) continue;
      const c = [...w.doors.map(d => [...d, -1, 2.35]), ...w.windows.map(d => [...d, 1.1, 2.5])].find(d => abs(s - d[0]) < d[1]);
      for (const [p, q] of c ? [[0, c[2]], [c[3], t]] : [[0, t]]) if (q - p > 0.2) {
        M.paint(R.chance(0.6) ? T.wood : R.chance(0.5) ? T.worn : T.dark, R.rnd(0.65, 1.12), T.green, R.chance(0.35) ? R.rnd(0.1, 0.45) : 0);
        M.beam(wallAt(w, s, p, 0.09), wallAt(w, s, q, 0.09), w.l / n / 2 - 0.005, 0.016, { up: w.N, jit: 0.007, end: 0.75 });
      }
    }
    for (const y of [0.5, w.h * 0.5, w.h - 0.4]) for (const [p, q] of cutBy(w, 0, w.l, y)) if (y < w.top((p + q) / 2)) {
      M.paint(T.dark, R.rnd(0.9, 1.15));
      M.beam(wallAt(w, p, y, 0.04), wallAt(w, q, y, 0.04), 0.055, 0.035, { up: w.N, jit: 0.008 });
    }
  }
  wallFar(W, M, w, T.wood);
};
// what is left of the stretch p … q at height y between doors and windows
const cutBy = (w, p, q, y) => {
  let out = [[p, q]];
  for (const d of [...w.doors.map(d => [...d, -1, 2.35]), ...w.windows.map(d => [...d, 1.1, 2.5])]) {
    if (y < d[2] || y > d[3]) continue;
    const u = d[0] - d[1], v = d[0] + d[1];
    out = out.flatMap(([a, b]) => (v <= a || u >= b ? [[a, b]] : [[a, u], [v, b]])).filter(([a, b]) => b - a > 0.12);
  }
  return out;
};
CRAFT.hull.wall = CRAFT.rope.wall = CRAFT.plank.wall;
CRAFT.iron.wall = function (W, w) {
  const { T, R } = W, M = W.at((w.a[0] + w.b[0]) / 2, (w.a[2] + w.b[2]) / 2), n = max(1, Math.round(w.l / 1.4)), m = max(1, Math.round(w.h / 1.3));
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * w.l;
    if (w.open(s, 1)) continue;
    M.paint(T.iron, R.rnd(0.9, 1.15));
    M.beam(wallAt(w, s, -0.05), wallAt(w, s, w.top(clamp(s, 0, w.l))), 0.04, 0.05, { up: w.N, soft: 0.12 });
  }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const y0 = (j / m) * w.h, y1 = ((j + 1) / m) * w.h, y = (y0 + y1) / 2;
    for (const [p, q] of cutBy(w, (i / n) * w.l, ((i + 1) / n) * w.l, y)) {
      if (y > w.top((p + q) / 2) || R.chance(0.04 + 0.2 * w.ruin)) continue;
      M.paint(T.iron, R.rnd(0.7, 1.35));
      M.box(wallAt(w, (p + q) / 2, y, 0.05), w.D, [0, 1, 0], w.N, [(q - p) / 2 + 0.03, (y1 - y0) / 2 + 0.03, 0.012], { jit: 0.006, soft: 0.12 });
      for (const a of [-1, 0, 1]) for (const b of [-1, 1]) this.rivet(M, wallAt(w, (p + q) / 2 + a * ((q - p) / 2 - 0.05), y + b * ((y1 - y0) / 2 - 0.05), 0.062), w.N);
    }
  }
  wallFar(W, M, w, T.iron);
};
// stems grown side by side, or the staves of something
CRAFT.root.wall = CRAFT.bone.wall = function (W, w) {
  const { T, R } = W, M = W.at((w.a[0] + w.b[0]) / 2, (w.a[2] + w.b[2]) / 2), bone = this === CRAFT.bone, n = Math.round(w.l / (bone ? 0.42 : 0.24));
  for (let i = 0; i < n; i++) {
    const s = ((i + 0.5) / n) * w.l, r = bone ? R.rnd(0.06, 0.1) : R.rnd(0.09, 0.14), t = min(w.h, w.top(s)) + R.rnd(-0.2, 0.3), c = [...w.doors.map(d => [...d, -1, 2.35]), ...w.windows.map(d => [...d, 1.1, 2.5])].find(d => abs(s - d[0]) < d[1]);
    for (const [p, q] of c ? [[0, c[2]], [c[3], t]] : [[-0.1, t]]) if (q - p > 0.2) {
      M.paint(bone ? T.bone : R.chance(0.7) ? T.dark : T.weed, R.rnd(0.8, 1.4), T.green, 0.15);
      M.tube([wallAt(w, s, p), wallAt(w, s + R.rnd(-0.06, 0.06), (p + q) / 2, R.rnd(-0.06, 0.06)), wallAt(w, s, q)], [r, r * 0.95, r * 0.8], 5, { cap: false, lump: 0.08 });
    }
  }
  for (const y of [0.7, 2.7, w.h - 0.5]) for (const [p, q] of cutBy(w, 0, w.l, y)) if (y < w.top((p + q) / 2)) {
    M.paint(T.rope, R.rnd(0.85, 1.1));
    for (const g of [-1, 1]) M.tube([wallAt(w, p, y, g * 0.12), wallAt(w, (p + q) / 2, y - 0.04, g * 0.13), wallAt(w, q, y, g * 0.12)], 0.026, 4, { cap: false });
  }
  wallFar(W, M, w, bone ? T.bone : T.dark);
};

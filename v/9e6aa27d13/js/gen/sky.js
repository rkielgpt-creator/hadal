// ───────────────────────── how much of the sea overhead each point can see: a coarse box of air round the player ─────────────────────────
// Cells sit on a fixed grid of the world, so moving the box never changes the value at a place.
const AIRBOX = { w: 48, h: 14, d: 48, cell: 2, y0: -1 };
// Centres of the same half-metre samples already used for the water.
function skyFloor(depth) {
  const N = 128, top = new Float32Array(N * N);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) top[j * N + i] = depth[(j * 2 + 1) * N * 2 + i * 2 + 1];
  return top;
}
// posts: [x, z, r, top] of everything tall
function* skyVolume(cx, cz, top, posts) {
  const A = AIRBOX,
    N = 128, // the ground under and around, one height a metre
    x0 = Math.round(cx / 8) * 8 - (A.w * A.cell) / 2,
    z0 = Math.round(cz / 8) * 8 - (A.d * A.cell) / 2,
    gx = x0 - 16,
    gz = z0 - 16,
    solid = top.slice();
  for (const p of posts) {
    const r = p[2],
      i0 = Math.floor(p[0] - r - gx),
      i1 = Math.floor(p[0] + r - gx),
      j0 = Math.floor(p[1] - r - gz),
      j1 = Math.floor(p[1] + r - gz);
    for (let j = max(0, j0); j <= min(N - 1, j1); j++)
      for (let i = max(0, i0); i <= min(N - 1, i1); i++) {
        const dx = gx + i + 0.5 - p[0],
          dz = gz + j + 0.5 - p[1];
        if (dx * dx + dz * dz < (r + 0.4) * (r + 0.4) && solid[j * N + i] < p[3]) solid[j * N + i] = p[3];
      }
  }
  yield;
  const out = new Uint8Array(A.w * A.h * A.d),
    DIR = 12,
    STEPS = [1.5, 3, 4.6, 6.4, 8.6, 11.4, 15],
    ox = [],
    oz = [];
  for (let a = 0; a < DIR; a++)
    for (const s of STEPS) {
      ox.push(Math.round(sin(((a + 0.5) / DIR) * TAU) * s));
      oz.push(Math.round(cos(((a + 0.5) / DIR) * TAU) * s));
    }
  const S = STEPS.length,
    tops = new Float32Array(DIR * S);
  for (let k = 0; k < A.d; k++) {
    for (let i = 0; i < A.w; i++) {
      const c = (k * A.cell + 16 + 1) * N + i * A.cell + 16 + 1,
        g = top[c];
      let highest = -Infinity, lastY, value;
      for (let q = 0; q < DIR * S; q++) {
        tops[q] = solid[c + oz[q] * N + ox[q]];
        if (tops[q] > highest) highest = tops[q];
      }
      for (let j = 0; j < A.h; j++) {
        const y = max(A.y0 + (j + 0.5) * A.cell, g + 0.3), o = i + A.w * (j + A.h * k);
        // No ray can hit a blocker lower than the eye. Samples buried
        // under the same floor all ask about the same height.
        if (y >= highest) {
          out[o] = 255;
          continue;
        }
        if (y === lastY) {
          out[o] = value;
          continue;
        }
        let v = 0;
        for (let a = 0; a < DIR; a++) {
          let t = 0;
          for (let s = 0; s < S; s++) {
            const e = (tops[a * S + s] - y) / STEPS[s];
            if (e > t) t = e;
          }
          v += 1 / (1 + t * t);
        }
        lastY = y;
        out[o] = value = clamp(Math.pow(v / DIR, 1.25) * 255, 0, 255);
      }
    }
    if (k % 3 === 2) yield;
  }
  return { data: out, w: A.w, h: A.h, d: A.d, lo: [x0, A.y0, z0], size: [A.w * A.cell, A.h * A.cell, A.d * A.cell] };
}

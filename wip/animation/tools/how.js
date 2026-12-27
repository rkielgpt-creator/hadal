window.HOW = () => { const p = G.player, c = p.body.cape, { nx, ny } = c, y = p.yaw, X = [Math.cos(y), 0, -Math.sin(y)]; let up = 0, flip = [], s = [];
  for (let j = 0; j < ny; j++) { let f = 0, w = 0; for (let i = 1; i < nx; i++) { const a = (j * nx + i - 1) * 3, b = a + 3, d = (c.p[b] - c.p[a]) * X[0] + (c.p[b + 2] - c.p[a + 2]) * X[2]; if (d > 0.004) f++; w -= d; } flip.push(f); s.push(+w.toFixed(2)); }
  const hem = []; for (let i = 0; i < nx; i++) { hem.push(+(c.p[((ny - 1) * nx + i) * 3 + 1] - World.height(p.pos[0], p.pos[2])).toFixed(2)); for (let j = 1; j < ny; j++) if (c.p[(j * nx + i) * 3 + 1] > c.p[((j - 1) * nx + i) * 3 + 1] + .004) up++; }
  return JSON.stringify({ up, flip: flip.join(''), wide: s.join(' '), hem: hem.join(' ') }); };

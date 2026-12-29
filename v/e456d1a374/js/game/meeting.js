






Object.assign(G, {
  meet(f, o) {
    const p = this.player, key = 'met.' + (f.spot ? f.spot.id : f.name), D = dist2(f.pos, p.pos);
    if (this.did[key] || this.mode !== 'play' || this.cut || this.cine || this.moving || p.dead || p.aloft || p.climb || p.held || f.dead || f.hp < f.maxHp || D < 2.2 || window.NOMEET) return false;
    this.did[key] = 1;
    const tall = Stage.w < Stage.h,
      asp = Stage.w / Stage.h,
      to = vnorm([p.pos[0] - f.pos[0], 0, p.pos[2] - f.pos[2]]),
      across = [to[2], 0, -to[0]],

      free = s => this.room([p.pos[0], p.pos[1] + 1, p.pos[2]], to[0] * 0.92 + across[0] * 0.38 * s, to[2] * 0.92 + across[2] * 0.38 * s, 4) + this.room([f.pos[0] + to[0] * 1.6, f.pos[1] + 1.6, f.pos[2] + to[2] * 1.6], to[0] * 0.9 + across[0] * 0.44 * s, to[2] * 0.9 + across[2] * 0.44 * s, 4),
      s = free(1) >= free(-1) - 0.3 ? 1 : -1,
      side = vmul(across, s),
      from = (k, l) => vnorm(vadd(vmul(to, k), vmul(side, l))),

      stand = (q, d, far, up) => {
        const w = max(0.7, min(far, this.room(q, d[0], d[2], far + 0.4, up / max(far, 0.1)) - 0.25)), e = vadd(q, vmul(d, w));
        e[1] = max(q[1] + (up * w) / far, World.height(e[0], e[2]) + 0.3);
        return e;
      },
      A = o.omenS || 1.6,
      B = A + (o.riseS || 2.3),
      C = B + (o.faceS || 2.4),
      E = C + 1.35;
    let on = false,
      open;
    const stir = () => {
      if (on || f.dead || f.gone) return;
      on = true;
      this.meeting = f;
      o.stir();
    };
    this.meeting = f;
    p.yaw = yawOf(p.pos, f.pos);
    const eye = (t, scene) => {
      if (f.dead || f.gone) scene.d = min(scene.d, t + 0.95);
      if (t < A) {
        const q = o.omen(), k = smooth(0, A, t), r = (o.near || 1.4) * lerp(1.12, 0.94, k) * (tall ? 1.15 : 1);
        return { p: stand(q, from(0.75, 0.62), r, o.omenUp === undefined ? 0.28 * r : o.omenUp), l: q, f: 0.62, dof: 0.75, dd: r, pk: 1.25 };
      }
      if (t < B) {
        const k = smooth(A, B, t), far = D + 3.2, mid = o.mid ? o.mid() : vadd(f.pos, [0, lerp(0.42, 0.52, k) * o.high, 0]);

        const r = o.high * 1.9;

        if (D > 8.5 && open === undefined) open = this.room([f.pos[0], f.pos[1] + 0.9, f.pos[2]], from(0.92, 0.38)[0], from(0.92, 0.38)[2], r, 0.05) > r * 0.8;
        if (open) {
          return { p: stand([f.pos[0], f.pos[1] + 0.55, f.pos[2]], from(0.92, 0.38), lerp(r * 1.08, r * 0.94, k), 0.1), l: mid, f: 0.62, dof: 0.2, dd: r, pk: 1.25 };
        }
        const at = vadd(p.pos, vmul(side, tall ? 0.74 : 1.25)), e = stand([at[0], p.pos[1] + 0.55, at[2]], to, lerp(3.3, 2.9, k), -0.05);
        return { p: e, l: mid, f: clamp(2 * Math.atan((o.high * 0.72) / far), 0.46, 0.95), pk: tall ? 1.45 : 1.25 };
      }
      if (t < C) {
        const q = o.face(), k = smooth(B, C, t), r = (o.faceR || 0.8) / Math.tan(0.25) * lerp(1.12, 0.96, k) * (tall ? o.broad || 1.1 : 1), d = from(lerp(0.9, 0.97, k), lerp(0.42, 0.24, k)),
          e = stand(q, d, r, (o.faceUp || 0) * r), fw = vnorm(vsub(q, e)), rt = vnorm(vcross(fw, [0, 1, 0])),
          by = tall ? 0 : 0.34 * r * Math.tan(0.25) * asp;
        return { p: vsub(e, vmul(rt, by * 0.8)), l: vsub(q, vadd(vmul(rt, by), [0, tall ? 0.34 * (o.faceR || 0.8) : 0, 0])), f: 0.5, dof: 0.55, dd: r, pk: 1.25 };
      }
      const k = smooth(C, E - 0.15, t), fw = vmul(to, -1);
      return { p: vadd(p.pos, vadd(vadd(vmul(fw, lerp(1.2, -3.4, k)), vmul(side, lerp(1.35, 0.7, k))), [0, lerp(1, 1.9, k), 0])), l: vadd(p.pos, vadd(vmul(fw, 9 * k * k), [0, lerp(1.2, 1.8, k), 0])), f: lerp(0.66, 0.84, k), dof: 0.5 * (1 - k), dd: 2, pk: tall ? 1.45 : 1.3 };
    };
    this.scene({
      d: E,
      out: 0.95,
      f: eye,
      beats: [[A, stir], ...(o.beats || []), ...(o.name ? [[B + 0.35, () => UI.bossName(o.name[0], o.name[1] || '', true)]] : []), [C + 0.05, () => p.mo.startFidget('g_grip', true)],
        [C + 0.1, () => (this.cam.yaw = yawOf(p.pos, f.pos))]],
      skip: () => {
        stir();
        UI.vis('name', 0);
      },
      end: () => {
        stir();
        this.meeting = null;
        if (!f.dead) this.cam.yaw = yawOf(p.pos, f.pos);
        if (!f.dead && Input.auto) this.lockOn(this.bossF || f);
        if (o.end) o.end();
      },
    });
    return true;
  },
});

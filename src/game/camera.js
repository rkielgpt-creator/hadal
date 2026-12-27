// ───────────────────────── the camera: over the shoulder, on the foe, and in scenes ─────────────────────────
// A scene is G.cine = { t: 0, d: seconds, out: how long it eases back, f(t, cine) → { p, l, f, dof, dd, pk }, end() {}, skip() {} }:
// p eye, l looked at, f field of view (times pk on an upright phone), dof blur, dd its distance. skip() makes good whatever the scene was still to do.
Object.assign(G, {
  // how far from F, up to `far`, the eye may go before something solid comes between them. dx, dz: how far that takes it over the ground, for each metre
  room(F, dx, dz, far) {
    const nearby = World.blockers(F[0], F[2], far + 0.22),
      count = nearby.length,
      A = dx * dx + dz * dz;
    let dd = far;
    for (let i = 0; i < count + this.beacons.length; i++) {
      let ox, oz, r;
      if (i < count) {
        const s = nearby[i];
        ox = F[0] - s[0];
        oz = F[2] - s[1];
        r = s[2] + 0.22;
      } else {
        const b = this.beacons[i - count];
        if (!b.act || dist2(b.p, F) >= far + 1.2) continue;
        ox = F[0] - b.p[0];
        oz = F[2] - b.p[2];
        r = 0.79 + 0.22;
      }
      const Bq = ox * dx + oz * dz,
        C = ox * ox + oz * oz - r * r;
      if (C < 0) continue;
      const D = Bq * Bq - A * C;
      if (D <= 0) continue;
      const t = (-Bq - sqrt(D)) / A;
      if (t > 0.3 && t < dd) dd = t;
    }
    return dd;
  },
  camera(raw, dt, I) {
    const c = this.cam,
      p = this.player,
      asp = Stage.w / Stage.h,
      port = asp < 1;
    const base = port ? lerp(1.16, 0.96, sat((asp - 0.45) / 0.5)) : 0.9;
    let fov = base;
    const lk = p.lock && !p.lock.dead ? p.lock : null;
    const m = p.rig.P[1];
    const tgt = [lerp(p.pos[0], m[0], 0.5), p.pos[1] + (port ? 1.42 : 1.5), lerp(p.pos[2], m[2], 0.5)];
    c.idle += raw;
    if (abs(I.cx) + abs(I.cy) > 0.001) {
      c.idle = 0;
      this.did.look = (this.did.look || 0) + abs(I.cx);
    }
    const wee = !port && Stage.h < 520;
    let dist = port ? 4.3 : wee ? 3.25 : 3.8,
      side = port ? 0.1 : 0.42,
      pitch; // small screens stand closer
    if (lk) {
      const y = yawOf(p.pos, lk.pos),
        d = dist2(p.pos, lk.pos);
      c.yaw = dampA(c.yaw, y + (port ? 0.05 : 0.27) * (1 - 0.6 * smooth(3, 8, d)), 5.2, raw);
      const tall = lk.tall || 0; // 0 about our size … 1 a keeper five metres high
      dist += tall * (port ? 3.0 : wee ? 2.5 : 2.0) + clamp(d - 3, 0, 8) * 0.1;
      if (!port) fov += tall * 0.08;
      pitch = lerp(0.27, port ? 0.17 : 0.02, tall) + (d < 2.8 ? 0.07 : 0);
      side = port ? 0.05 : lerp(0.66, 0.5, tall);
      // a keeper who has gone up into the roof: from further back, and from lower down, so that he and the floor under him are both in the picture
      const up = tall && lk.lockP ? tall * clamp(lk.lockP()[1] - p.pos[1] - 4.6, 0, 6) : 0;
      dist += up * 0.7;
      pitch -= up * 0.035;
      const f = port ? tall * 0.1 + 0.06 : tall * 0.2 + 0.1;
      tgt[0] = lerp(tgt[0], lk.pos[0], f);
      tgt[2] = lerp(tgt[2], lk.pos[2], f);
      tgt[1] += tall * (port ? 0.95 : 0.98);
      c.pitch = damp(c.pitch, pitch, 3.5, raw);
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
      c.yaw += I.cx;
      c.pitch = clamp(c.pitch + I.cy, -0.42, 0.95);
      if (c.idle > 1.0 && p.sp > 1 && !this.cut) {
        const a = wrapA(p.yaw - c.yaw);
        if (abs(a) < 2.4) c.yaw += clamp(a, -1, 1) * (Input.touch ? 1.15 : 0.55) * sin(min(abs(a), PI / 2)) * raw * min(1, p.sp / 3);
        c.pitch = damp(c.pitch, 0.13, 0.6, raw);
      }
      if (c.recenter > 0 && p.state !== 'castO') {
        c.recenter -= raw;
        c.yaw = dampA(c.yaw, p.yaw, 12, raw);
      }
      if (p.sp > 5) fov += 0.06;
    }
    // a body going round on the chain passes between him and the eye: farther back, and higher
    const swing = p.state === 'castO' || (p.cast.phase === 'come' && I.castHeld);
    c.over = damp(c.over || 0, swing ? 1 : 0, swing ? 6 : 2.5, raw);
    if (swing) dist += port ? 0.8 : 1.3;
    const kf = 1 - exp(-(p.state === 'roll' ? 6 : 10) * raw);
    c.f = vlerp(c.f, tgt, kf);
    c.dist = damp(c.dist, dist, 3, raw);
    c.side = damp(c.side, side, 3, raw);
    const cp = cos(c.pitch),
      dir = [sin(c.yaw) * cp, -sin(c.pitch), cos(c.yaw) * cp],
      rt = [-cos(c.yaw), 0, sin(c.yaw)];
    const F = vmad(c.f, rt, c.side);
    let dd = this.room(F, -dir[0], -dir[2], c.dist);
    c.d = dd < c.d ? damp(c.d, dd, 18, raw) : damp(c.d, dd, 2.5, raw);
    let pos = vmad(F, dir, -c.d);
    const gy = max(World.height(pos[0], pos[2]), 0) + 0.28;
    if (pos[1] < gy) pos[1] = gy;
    let look = vmad(F, dir, 4),
      up = [0, 1, 0],
      dof = 0,
      dofd = 5;
    if (port) look[1] -= 0.46; // keep the hero above the thumbs
    if (c.over > 0.01) {
      pos[1] += 0.75 * c.over;
      look[1] -= 0.35 * c.over;
    }
    // riposte: swing round to the side for the kill
    if (this.rc) {
      const r = this.rc;
      r.t += dt;
      const w = smooth(0, 0.28, r.t) * (1 - smooth(r.d - 0.5, r.d, r.t)),
        y = p.yaw,
        a = y + r.s * (1.25 - 0.35 * smooth(0, r.d, r.t)),
        h = r.big,
        own = r.f.coup && r.f.vital(), // one that asks for a finish of its own is looked at where that goes in
        md = vlerp(p.pos, own || r.f.pos, h ? 0.55 : 0.42),
        far = r.far * (port ? 1.45 : 1),
        D = (r.D = damp(r.D || far, max(1.5, this.room(md, -sin(a), -cos(a), far) - 0.1), 9, raw)),
        q = [md[0] - sin(a) * D, p.pos[1] + (h ? 1.5 : 1.25), md[2] - cos(a) * D],
        ly = p.pos[1] + (h ? 1.75 : 1.28);
      q[1] = max(q[1], World.height(q[0], q[2]) + 0.4);
      pos = vlerp(pos, q, w);
      look = vlerp(look, [md[0], own ? lerp(ly, own[1] + 0.1, 0.4) : ly, md[2]], w);
      fov = lerp(fov, h ? 0.82 : 0.74, w);
      dof = w * 0.5;
      dofd = D;
      if (r.t >= r.d) this.rc = null;
    }
    if (this.cine) {
      const q = this.cine;
      q.t += raw;
      const s = q.f(q.t, q);
      const w = q.out ? 1 - smooth(q.d - q.out, q.d, q.t) : 1;
      pos = vlerp(pos, s.p, w);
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
      free = s => min(...[1.25, 0.9].map(a => this.room(vlerp(p.pos, f.pos, 0.42), -sin(p.yaw + s * a), -cos(p.yaw + s * a), far)));
    let s = random() < 0.5 ? 1 : -1;
    if (free(s) < min(far, free(-s))) s = -s;
    this.rc = { t: 0, d: 1.75, f, s, big, far };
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

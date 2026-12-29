// ───────────────────────── the Fathomer's body: skeleton, cloth, chain, the lantern and what lives in it ─────────────────────────
// Used by the hero and by the Hollow Fathomers. Feed it a pose and two placed feet (HeroMotion does both).
const JELLY0 = 40, // where the lantern's jellyfish and the chain keep their bones in the hero's row
  CHAIN0 = 70,
  CHAINN = 26,
  HLINK = 0.0415;
const JELLY_P = [0, 0, 0],
  JELLY_Q = [0, 0, 0, 1],
  JELLY_B = [0, 0, 0],
  BONE_AT0 = [0, 0, 0],
  BONE_STILL = [0, 0, 0, 1];
const setBoneS = (row, i, q, p, sx, sy, sz) => {
  R.setBone(row, i, q, p, BONE_AT0);
  const o = (row * MAXB + i) * 12,
    B_ = R.bones;
  for (let r = 0; r < 3; r++) {
    B_[o + r * 4] *= sx;
    B_[o + r * 4 + 1] *= sy;
    B_[o + r * 4 + 2] *= sz;
  }
};
// a chain hung between two points: verlet beads, then links laid along them at a fixed pitch
const HC_A = [0, 0, 0], HC_B = [0, 0, 0], HC_D = [0, 0, 0], HC_UP = [0, 0, 0], HC_AT = [0, 0, 0], HC_EVEN = [0, 0, 0, 1], HC_ODD = [0, 0, 0, 1]; // what the chain is worked out in
// (swingLamp, hangChain)
const HC_Y = [0, 1, 0], HC_QF = [0, 0, 0, 1], HC_QY = [0, 0, 0, 1], HC_RING = [0, 0, 0], HC_HIP = [-0.205, 1.03, -0.075], HC_WAIST = [0, 1.04, 0], HC_SEAT = [0, 0.92, 0],
  HC_LEGS = [[null, null, 0.115], [null, null, 0.085], [[0, 0, 0], [0, 0, 0], 0.205]];
class HeroChain {
  constructor(mesh, row) {
    this.act = mesh ? { mesh, skin: 1, row, em: 0.05, rim: 0.22, copies: 1, stride: CHAINN } : null;
    this.row = row;
    this.n = 18;
    this.p = null;
    this.len = 1.2;
    this.c = new Float32Array(3 * 64);
  }
  // a, b ends; len of chain between them; tight 0..1; col: capsules [a,b,r]; gy floor
  step(a, b, dt, gy, col, o = {}) {
    const n = this.n,
      seg = this.len / (n - 1);
    if (!this.p || vdist(this.p[0], a) > 2.5) {
      this.p = [];
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1),
          q = vlerp(a, b, u);
        q[1] -= sin(PI * u) * min(0.4, this.len * 0.3);
        this.p.push(q);
      }
      this.q = this.p.map(x => x.slice());
    }
    const { p, q } = this,
      N = 3,
      h = min(dt, 0.034) / N,
      dr = exp(-(o.drag || 1.8) * h);
    if (h <= 0) return;
    const a0 = vcopy(HC_A, p[0]),
      b0 = vcopy(HC_B, p[n - 1]);
    for (let s = 0; s < N; s++) {
      for (let i = 1; i < n - 1; i++) {
        const x = p[i],
          y = q[i],
          vx = (x[0] - y[0]) * dr,
          vy = (x[1] - y[1]) * dr,
          vz = (x[2] - y[2]) * dr;
        y[0] = x[0];
        y[1] = x[1];
        y[2] = x[2];
        x[0] += vx;
        x[1] += vy - 9.8 * h * h;
        x[2] += vz;
      }
      const f = (s + 1) / N;
      vlerpTo(p[0], a0, a, f);
      vlerpTo(p[n - 1], b0, b, f);
      for (let it = 0; it < 6; it++) {
        for (let i = 0; i < n - 1; i++) {
          const x = p[i],
            y = p[i + 1],
            dx = y[0] - x[0],
            dy = y[1] - x[1],
            dz = y[2] - x[2],
            L = sqrt(dx * dx + dy * dy + dz * dz) + 1e-9,
            wa = i === 0 ? 0 : 1,
            wb = i === n - 2 ? 0 : 1,
            k = (L - seg) / L / max(1, wa + wb);
          if (L < seg && !o.stiff) continue;
          x[0] += dx * k * wa;
          x[1] += dy * k * wa;
          x[2] += dz * k * wa;
          y[0] -= dx * k * wb;
          y[1] -= dy * k * wb;
          y[2] -= dz * k * wb;
        }
        for (let i = n - 2; i > 0; i--) {
          const x = p[i],
            y = p[i + 1],
            dx = y[0] - x[0],
            dy = y[1] - x[1],
            dz = y[2] - x[2],
            L = sqrt(dx * dx + dy * dy + dz * dz) + 1e-9;
          if (L < seg) continue;
          const wb = i === n - 2 ? 0 : 0.5,
            k = (L - seg) / L;
          x[0] += dx * k * (1 - wb);
          x[1] += dy * k * (1 - wb);
          x[2] += dz * k * (1 - wb);
          y[0] -= dx * k * wb;
          y[1] -= dy * k * wb;
          y[2] -= dz * k * wb;
        }
      }
      // A joint depends on the order of capsules but not on the other
      // joints in this pass. Calculate each capsule axis once per substep.
      if (col) for (const [A, B, radius] of col) {
        const bx = B[0] - A[0], by = B[1] - A[1], bz = B[2] - A[2],
          den = bx * bx + by * by + bz * bz + 1e-9, r = radius + 0.014;
        for (let i = 1; i < n - 1; i++) {
          const x = p[i],
            u = sat(((x[0] - A[0]) * bx + (x[1] - A[1]) * by + (x[2] - A[2]) * bz) / den),
            dx = x[0] - (A[0] + bx * u), dy = x[1] - (A[1] + by * u), dz = x[2] - (A[2] + bz * u),
            L = sqrt(dx * dx + dy * dy + dz * dz);
          if (L < r && L > 1e-5) {
            x[0] += (dx / L) * (r - L);
            x[1] += (dy / L) * (r - L);
            x[2] += (dz / L) * (r - L);
          }
        }
      }
      for (let i = 1; i < n - 1; i++) {
        const x = p[i];
        if (x[1] < gy + 0.012) {
          x[1] = gy + 0.012;
          q[i][0] = lerp(q[i][0], x[0], 0.3);
          q[i][2] = lerp(q[i][2], x[2], 0.3);
        }
      }
    }
  }
  // lay links along one or more polylines, end to end
  lay(lines, spin = 0) {
    if (!this.act) return;
    let total = 0;
    for (const l of lines) for (let i = 0; i + 1 < l.length; i++) total += vdist(l[i], l[i + 1]);
    const max_ = CHAINN * 5;
    let pitch = HLINK,
      k = 1;
    if (total / pitch > max_) {
      pitch = total / max_;
      k = min(1.6, pitch / HLINK);
    }
    const even = qaxisTo(HC_EVEN, 0, 0, 1, 0.35 + spin),
      odd = qaxisTo(HC_ODD, 0, 0, 1, PI / 2 + 0.35 + spin),
      width = k > 1 ? 1 + (k - 1) * 0.5 : 1;
    // a hundred links a frame: `up` and the link's place are two lists kept for the whole chain, the sums are as they were
    const up = vset(HC_UP, 0.3, 0.9, 0.2),
      at = HC_AT;
    let m = 0,
      left = pitch * 0.5;
    for (const l of lines)
      for (let i = 0; i + 1 < l.length && m < max_; i++) {
        const A = l[i],
          d = vsubTo(HC_D, l[i + 1], A),
          L = vlen(d);
        if (L < 1e-6) continue;
        const t = vmulTo(HC_D, d, 1 / L);
        let s = left;
        while (s < L && m < max_) {
          const ut = up[0] * t[0] + up[1] * t[1] + up[2] * t[2],
            e0 = up[0] - t[0] * ut,
            e1 = up[1] - t[1] * ut,
            e2 = up[2] - t[2] * ut,
            el = sqrt(e0 * e0 + e1 * e1 + e2 * e2);
          if (el > 1e-9) {
            up[0] = e0 / el;
            up[1] = e1 / el;
            up[2] = e2 / el;
          } else {
            up[0] = 0;
            up[1] = 1;
            up[2] = 0;
          }
          const q = qmulTo(HB_Q, qlookZTo(HB_Q, t, up), m & 1 ? odd : even); // setBoneS takes what it needs of it at once
          at[0] = A[0] + t[0] * s;
          at[1] = A[1] + t[1] * s;
          at[2] = A[2] + t[2] * s;
          setBoneS(this.row, CHAIN0 + m, q, at, width, width, k * 1.03);
          m++;
          s += pitch;
        }
        left = s - L;
      }
    this.act.copies = Math.max(1, Math.ceil(m / CHAINN));
    const end = this.act.copies * CHAINN;
    for (; m < end; m++) setBoneS(this.row, CHAIN0 + m, BONE_STILL, lines[0][0], 0, 0, 0);
  }
}
// the small living light. It pulses along like any jellyfish, quicker when he is hurt, and leans toward what it is afraid of
const JELLY_R = [0, 0, 0];
class Jelly {
  constructor(mesh, row) {
    this.act = mesh ? { mesh, skin: 1, row, em: 9, rim: 0, noShadow: 1 } : null;
    this.row = row;
    this.ph = random();
    this.y = 0;
    this.v = 0;
    this.tw = 0;
    this.open = 0;
    this.lag = [0, 0];
  }
  // m: rotation of the lantern, at: where its light sits; o: {fear 0..1, k brightness, flare, dead, push:[x,z] world}
  step(q, at, dt, t, o) {
    const rate = lerp(0.62, 1.7, o.fear) * (o.dead ? 0.25 : 1),
      was = this.ph;
    this.ph = (this.ph + rate * dt) % 1;
    const u = this.ph,
      squeeze = u < 0.24 ? smooth(0, 0.24, u) : 1 - smooth(0.24, 0.95, u),
      f = sat((o.flare || 0) / 5);
    this.sq = squeeze;
    if (was < 0.12 && u >= 0.12) this.v += 0.085 * (o.dead ? 0.2 : 1);
    this.v += (-0.05 - this.y * 5.5) * dt;
    this.v *= exp(-2.4 * dt);
    this.y = clamp(this.y + this.v * dt, -0.03, 0.03);
    this.tw += dt * 0.35;
    this.open = damp(this.open, f, 9, dt);
    this.lag[0] = damp(this.lag[0], o.push ? o.push[0] : 0, 5, dt);
    this.lag[1] = damp(this.lag[1], o.push ? o.push[1] : 0, 5, dt);
    // it stirs, very slightly, when she speaks down the line
    this.say = damp(this.say || 0, o.voice || 0, 14, dt);
    this.glow = (0.86 + 0.34 * squeeze + 0.22 * this.say) * (1 + 0.05 * n1(t * 9));
    if (!this.act) return;
    const w = (1 - 0.2 * squeeze) * (1 + 0.28 * this.open) * lerp(1, 0.8, o.dead ? 1 : 0),
      h = (1 + 0.2 * squeeze) * (1 + 0.12 * this.open),
      tilt = qmul(qaxis(0, 0, 1, -this.lag[0] * 0.5), qaxis(1, 0, 0, this.lag[1] * 0.5)),
      Q0 = qmul(qmul(q, tilt), qaxis(0, 1, 0, this.tw)),
      c = vadd(at, qrot(q, [0, this.y, 0]));
    setBoneS(this.row, JELLY0, Q0, c, lerp(1, w, 0.45), h, lerp(1, w, 0.45));
    setBoneS(this.row, JELLY0 + 1, Q0, c, w * (1 - 0.1 * squeeze), h, w * (1 - 0.1 * squeeze));
    // arms: eight lines of three joints, trailing a little behind the pulse
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU,
        long = k & 1,
        R0 = long ? 0.027 : 0.012;
      // twenty-four joints a frame: the turn, the place and the bind point are three lists kept for all of them, the sums are as they were
      const p = JELLY_P,
        ql = JELLY_Q,
        bind = JELLY_B,
        ax = -sin(a),
        az = cos(a),
        v1 = -(long ? 0.02 : 0.024);
      {
        const r = qrotTo(JELLY_R, Q0, vset(JELLY_R, cos(a) * R0 * w, -0.004, sin(a) * R0 * w));
        p[0] = c[0] + r[0];
        p[1] = c[1] + r[1];
        p[2] = c[2] + r[2];
        ql[0] = Q0[0];
        ql[1] = Q0[1];
        ql[2] = Q0[2];
        ql[3] = Q0[3];
      }
      for (let j = 0; j < 3; j++) {
        const wave =
          sin(t * 2.6 * rate + k * 1.9 - j * 1.1) * (0.12 + 0.13 * j) +
          (squeeze - 0.4) * (j === 0 ? 0.5 : -0.35) * (long ? 1 : 0.4) +
          this.open * (j === 0 ? 0.9 : 0.35);
        // positive bends outward
        const s = sin(wave / 2),
          b0 = ax * s,
          b1 = 0 * s,
          b2 = az * s,
          b3 = cos(wave / 2),
          a0 = ql[0],
          a1 = ql[1],
          a2 = ql[2],
          a3 = ql[3],
          x = a3 * b0 + a0 * b3 + a1 * b2 - a2 * b1,
          y = a3 * b1 - a0 * b2 + a1 * b3 + a2 * b0,
          z = a3 * b2 + a0 * b1 - a1 * b0 + a2 * b3,
          q3 = a3 * b3 - a0 * b0 - a1 * b1 - a2 * b2;
        ql[0] = x;
        ql[1] = y;
        ql[2] = z;
        ql[3] = q3;
        const i = JELLY0 + 2 + k * 3 + j;
        bind[0] = cos(a) * R0;
        bind[1] = -0.004 - j * (long ? 0.02 : 0.024);
        bind[2] = sin(a) * R0;
        R.setBone(this.row, i, ql, p, bind);
        const tx = 2 * (y * 0 - z * v1),
          ty = 2 * (z * 0 - x * 0),
          tz = 2 * (x * v1 - y * 0);
        p[0] = p[0] + (0 + q3 * tx + y * tz - z * ty);
        p[1] = p[1] + (v1 + q3 * ty + z * tx - x * tz);
        p[2] = p[2] + (0 + q3 * tz + x * ty - y * tx);
      }
    }
  }
}
const HB_O = [0, 1.485, -0.1], // read only
  HB_OO = [0, 0, 0], HB_Q = [0, 0, 0, 1], HB_HIPS = [0, 0, 0], HB_FY = [0, 0, 0], HB_UP = [0, 0, 0], HB_FWD = [0, 0, 0], HB_Y = [0, 0, 0], HB_Z = [0, 0, 0], HB_X = [0, 0, 0], HB_T = [0, 0, 0];
class HeroBody {
  constructor(assets, row, o = {}) {
    this.rig = new HeroRig(assets.heroBones, { ground: (x, z) => this.groundAt(x, z) });
    this.groundAt = () => 0;
    this.row = row;
    const g = this.rig;
    this.a = { mesh: assets.hero, skin: 1, row, em: 5, rim: 0.34 };
    this.sword = { mesh: assets.fluke, m: m4(), em: 0.05, ds: 0.55, rim: 0.25 };
    this.lamp = { mesh: assets.lantern, m: m4(), em: 9, rim: 0.05 };
    this.actors = [this.a, this.sword, this.lamp];
    this.jelly = new Jelly(assets.jelly, row);
    if (this.jelly.act) this.actors.push(this.jelly.act);
    this.chain = new HeroChain(assets.chain, row);
    if (this.chain.act) this.actors.push(this.chain.act);
    // the end of the line, made fast to nothing. Shown only once the story has shown it
    this.end = assets.lineend ? { mesh: assets.lineend, skin: 1, row, em: 0, rim: 0.2, hide: true } : null;
    if (this.end) this.actors.push(this.end);
    this.assets = assets;
    this.worn = [];
    this.buildCloth(g, o);
    this.fresh = 1;
    this.hang = new Pendant(0.26, 0.13, 0.085);
    this.lampOn = 1;
    this.cover = 0; // how far the cape is drawn over it
    this.low = 0; // how far he crouches under it
    this.flick = 1;
    this.t = 0;
    this.swordFree = null; // {p, q, k}: the anchor is somewhere else. k under 1 brings it back to the hand
    this.line = null; // set while the chain is paid out: a list of points from hand to anchor
    this.fear = 0;
    this.flame = [0, 0, 0];
    this.slow = [0, 0, 0];
  }
  buildCloth(g, o) {
    // (pins are written into the list that is handed in, o)
    const pinC = (n, w, y, z, bow, bone) => (i, j, o) => {
      const u = (i / (n - 1)) * 2 - 1;
      return g.attachTo(o, bone, vset(HB_T, -u * w, y - 0.035 * u * u, z + bow * u * u));
    };
    const col = clothOn(g, [
      [3, [0, 1.4, 0.0], 2, [0, 1.16, 0.0], 0.182],
      [1, [0, 1.02, 0], 1, [0, 0.9, 0], 0.205],
      [14, 15, 0.125],
      [18, 19, 0.125],
      [15, 16, 0.085],
      [19, 20, 0.085],
      [7, 8, 0.08],
      [11, 12, 0.08],
      [3, [0.1, 1.47, -0.02], 3, [-0.1, 1.47, -0.02], 0.13],
      [1, [0.13, 1.0, -0.15], 1, [-0.17, 1.0, -0.15], 0.13], // pouch and roll at the back of the belt
    ]);
    const low = clothOn(g, [
      [1, [0, 1.04, 0], 1, [0, 0.92, 0], 0.212],
      [14, 15, 0.135],
      [18, 19, 0.135],
      [15, 16, 0.09],
      [19, 20, 0.09],
    ]);
    // the hem of the mail skirt goes with both thighs at once; the front tab lies on it
    const hem = (o, x) => {
        const p = vset(HB_T, x, 0.735, sqrt(0.0625 - x * x) / 1.16 - 0.03),
          l = smooth(-0.07, 0.07, x) * 0.62;
        vmulTo(o, g.attachTo(o, 1, p), 0.38);
        vaddTo(o, o, vmulTo(HB_X, g.attachTo(HB_X, 14, p), l));
        return vaddTo(o, o, vmulTo(HB_X, g.attachTo(HB_X, 18, p), 0.62 - l));
      },
      tabs = [-0.115, -0.045, 0.03, 0.105].map(x => [[0, 0, 0], [0, 0, 0], 0.062, x]),
      skirt = low().concat(tabs.map(t => t.slice(0, 3))),
      front = () => {
        low();
        for (const [a, b, , x] of tabs) {
          g.attachTo(a, 1, vset(HB_T, x, 0.96, 0.135));
          hem(b, x);
        }
        return skirt;
      };
    // the cape hangs from the left shoulder across to the right shoulder blade, so that the sword arm and the right leg are free of it.
    // It is cut longer on the left, and has been torn twice from the hem
    const NX = 16,
      NY = 15,
      SL = [
        [4, 8],
        [9, 6],
      ],
      col_x = [];
    {
      let x = 0;
      for (let i = 0; i < NX; i++) {
        col_x.push(x);
        x += SL.some(q => q[0] === i) ? 0.35 : 1;
      }
      for (let i = 0; i < NX; i++) col_x[i] /= x - 1;
    }
    this.capeCols = col_x;
    const hung = gathered({
      cols: col_x,
      rows: NY,
      wide: [0.66, 1.12],
      span: [0.45, 0.7],
      folds: [-0.2, 0.9, 0.3, -0.9, -0.5, 0.8, 1, -0.3, -1, 0.2, 1, 0.4, -0.9, -0.6, 0.7, 0],
      drop: u => lerp(1.18, 1.0, u),
    });
    this.cape = new HeroCloth({
      nx: NX,
      ny: NY,
      w: 0.47,
      flare: 0.33,
      h: 1.16,
      cut: (i, j) => hung[j][i],
      slits: SL,
      pin: (i, j, o) => {
        const x = hung[0][i][0],
          z = hung[0][i][2],
          u = x / 0.225;
        return g.attachTo(o, 3, vset(HB_T, 0.03 - x, 1.485 - 0.035 * u * u, -0.152 + 0.075 * u * u - max(z, -0.01))); // sewn down where a fold would go into his back
      },
      colliders: () => (this.cover > 0.02 ? col().concat(this.covered()) : col()),
      back: F => {
        // The chest origin and axes are common to every row of the cape.
        // (all of it in the scratch lists before the class: fourteen rows a frame, and nothing of it is kept but the numbers in F)
        const O = g.attachTo(HB_OO, 3, HB_O), hips = HB_HIPS, fy = HB_FY,
          up = qrotTo(HB_UP, g.R[3], V_UP), forward = qrotTo(HB_FWD, g.R[3], V_FWD);
        hips[0] = g.P[1][0]; hips[1] = O[1]; hips[2] = g.P[1][2];
        fy[0] = sin(g.yaw); fy[1] = 0; fy[2] = cos(g.yaw);
        for (let j = 1; j < NY; j++) {
          // Upper rows answer to the ribs, lower ones to the hips.
          // (the blends are written out: handed to a helper, k went on the heap for each of them)
          const v = j / (NY - 1), k = smooth(0.25, 0.7, v), r = j * 14, k8 = k * 0.8, Y = HB_Y, Z = HB_Z, o = HB_T;
          Y[0] = up[0] + (0 - up[0]) * k; Y[1] = up[1] + (1 - up[1]) * k; Y[2] = up[2] + (0 - up[2]) * k;
          Z[0] = forward[0] + (fy[0] - forward[0]) * k; Z[1] = forward[1] + (fy[1] - forward[1]) * k; Z[2] = forward[2] + (fy[2] - forward[2]) * k;
          o[0] = O[0] + (hips[0] - O[0]) * k8; o[1] = O[1] + (hips[1] - O[1]) * k8; o[2] = O[2] + (hips[2] - O[2]) * k8;
          vnormTo(Y, Y);
          vnormTo(Z, Z);
          const X = vnormTo(HB_X, vcrossTo(HB_X, Y, Z));
          F[r] = o[0]; F[r + 1] = o[1]; F[r + 2] = o[2];
          F[r + 3] = X[0]; F[r + 4] = X[2];
          F[r + 5] = Y[0]; F[r + 6] = Y[1]; F[r + 7] = Y[2];
          F[r + 8] = Z[0]; F[r + 9] = Z[1]; F[r + 10] = Z[2];
          F[r + 11] = 0.06 - v * 0.5;
          F[r + 12] = lerp(-0.02, 0.1, v);
          F[r + 13] = lerp(0.16, 0.12, v);
        }
      },
      layer: 5,
      cl: [0.7, 1.16, 0, 0],
      it: 4,
      grav: -13,
      drag: 2.7,
      stiffY: 0.22,
    });
    this.tabF = new HeroCloth({
      nx: 5,
      ny: 9,
      w: 0.19,
      flare: 0.05,
      h: 0.64,
      pin: pinC(5, 0.092, 1.045, 0.222, -0.012, 1),
      colliders: front,
      layer: 5,
      cl: [0.22, 0.64, 0.37, 0],
      it: 4,
      drag: 2.8,
      grav: -12,
      stiffX: 0.1,
      stiffY: 0.02, // wet wool: when he falls on his back it does not stand up like a board
    });
    // the tail of the oilskin: it stays between his legs and the cape
    this.tabB = new HeroCloth({
      nx: 6,
      ny: 9,
      w: 0.27,
      flare: 0.12,
      h: 0.62,
      pin: (i, j, o) => {
        const u = (i / 5) * 2 - 1;
        return g.attachTo(o, 1, vset(HB_T, -u * 0.135, 1.03, -0.205 + 0.03 * u * u));
      },
      colliders: low,
      back: F => {
        const f = dirY(g.yaw), o = g.P[1];
        F.set([o[0], o[1], o[2], f[2], -f[0], 0, 1, 0, -f[0], 0, -f[2], 0.3, 0, 9], 14);
        for (let j = 1; j < 9; j++) {
          if (j > 1) F.copyWithin(j * 14, 14, 28);
          F[j * 14 + 12] = 0.2 + (j / 8) * 0.1;
        }
      },
      layer: 5,
      cl: [0.27, 0.62, 0.71, 0],
      it: 3,
      drag: 4,
      grav: -11,
    });
    this.cloths = [this.cape, this.tabF, this.tabB];
    if (!window.NOART && o.art !== false) {
      Object.assign(this.cape, HeroArt.cape(col_x, SL, NY));
      Object.assign(this.tabF, HeroArt.tab());
      Object.assign(this.tabB, HeroArt.oilskin());
    }
    const an = () => [g.P[3][0], g.P[3][1], g.P[3][2], g.yaw];
    for (const c of this.cloths) {
      c.anchor = an;
      c.inh = 0.62;
    }
    this.cape.inh = 0.6;
    this.cape.bk = 0.2;
    this.tabF.bk = -0.1;
    this.tabB.bk = 0.1;
  }
  // the sinkers he carries hang from the line at his left hip: ids, up to three
  wear(ids) {
    const key = ids.join();
    if (key === this.wornKey) return;
    this.wornKey = key;
    const A = this.actors;
    for (const w of this.worn) A.splice(A.indexOf(w.a), 1);
    this.rig.sw = this.rig.sw.filter(q => !q.relic);
    this.worn = [];
    ids.forEach((id, k) => {
      const mesh = id && this.assets['rel_' + id];
      if (!mesh) return;
      const a = { mesh, m: m4(), em: 1, rim: 0.3 },
        an = [1.25, 0.82, 0.42][k],
        q = {
          i: this.rig.n + this.worn.length, // right behind his own bones: his lists of joints have no gaps (tests/relics.js)
          par: 1,
          p: [sin(an) * 0.212, 1.028 - 0.006 * k, cos(an) * 0.186],
          l: 0.075 + 0.012 * k,
          k: 2.5,
          d: 1.3 + 0.2 * k,
          m: 1.1,
          t: null,
          o: null,
          relic: 1,
        };
      this.rig.sw.push(q);
      this.worn.push({ a, q, y: an + 0.5 * k });
      A.push(a);
    });
  }
  frame(pose, dt, t, feet) {
    const g = this.rig;
    this.t = t;
    g.solve(pose, dt, feet);
    g.upload(this.row);
    const gy = this.groundAt(g.pos[0], g.pos[2]);
    this.holdSword(dt);
    for (const w of this.worn) w.a.m = m4trs(g.P[w.q.i], qmul(g.R[w.q.i], qaxis(0, 1, 0, w.y)), 1.15);
    this.swingLamp(dt, t, gy);
    this.hangChain(dt, gy);
    if (this.fresh) {
      this.fresh = 0;
      for (const c of this.cloths) c.reset();
      if (this.chain) this.chain.p = null;
    }
    this.cape.grips = this.cover > 0.02 ? this.drawn() : null;
    Perf.mark('cloth');
    for (const c of this.cloths) c.step(dt, t, gy);
    Perf.end();
  }
  // The cape drawn over the lantern (cover, 0 to 1): his left fist has its edge and holds it out before the light, and it hangs over his arm and the glass.
  // What it must go round besides his body:
  covered() {
    const g = this.rig,
      P = g.P,
      f = this.flame,
      tip = vmad(P[8], vnorm(vsub(P[8], vlerp(P[7], P[9], 0.5))), 0.05); // the plate on his elbow stands out behind it
    return [
      [tip, vlerp(tip, P[8], 0.6), 0.125 * this.cover],
      [P[8], P[9], 0.07],
      [g.lampP, vadd(f, [0, -0.06, 0]), 0.085 * this.cover],
    ];
  }
  // and which threads the fist has
  drawn() {
    const g = this.rig,
      P = g.P,
      y = g.yaw,
      k = smooth(0, 1, this.cover),
      // it goes round outside of the arm on its way there
      out = 0.3 * sin(PI * k),
      way = (h, l, u, f) => [h[0] + cos(y) * (l + out) + sin(y) * f, h[1] + u, h[2] - sin(y) * (l + out) + cos(y) * f],
      h = g.lampP,
      low = 0.09 * k * this.low, // crouching, he has it farther round
      arm = vlerp(P[8], h, 0.45),
      point = vmad(P[8], vnorm(vsub(P[8], vlerp(P[7], P[9], 0.5))), 0.18),
      n = this.cape.nx,
      thread = (row, across) => row * n + round(across * (n - 1));
    return {
      k: 0.8 * k,
      free: k > 0.1 ? round(n * 0.6) : 0,
      at: [
        [thread(5, 0), way(h, -0.05 - low, 0.05, 0.08 + low)],
        [thread(6, 0), way(h, -0.05 - low, -0.03, 0.12 + low)],
        [thread(5, 0.09), way(h, 0.05, 0.06, 0.07 + low)],
        [thread(5, 0.27), way(arm, 0.1, 0.05, 0.02)],
        [thread(4, 0.36), way(P[8], 0.125, 0.06, -0.05)],
        // and it goes behind the point of his elbow
        [thread(4, 0.47), vadd(point, [0, 0.05, 0]), 0.9],
        [thread(5, 0.52), vadd(point, [0, -0.05, 0]), 0.9],
        // crouching, he has drawn it down in front of the glass as well
        [thread(8, 0), way(h, -0.02, -0.2, 0.2), this.low * 0.5],
        [thread(8, 0.18), way(h, 0.12, -0.2, 0.16), this.low * 0.4],
      ],
    };
  }
  holdSword(dt) {
    const g = this.rig,
      f = this.swordFree;
    if (!f) {
      this.sp = g.swordP;
      this.sq = g.swordQ;
    } else if (f.k === 1) {
      this.sp = f.p;
      this.sq = f.q;
    } else {
      f.k = max(0, f.k - dt / (f.back || 0.14));
      const e = smooth(0, 1, f.k);
      this.sp = vlerp(g.swordP, f.p, e);
      this.sq = qslerp(g.swordQ, f.q, e);
      if (f.k <= 0) this.swordFree = null;
    }
    this.sword.m = m4trs(this.sp, this.sq);
  }
  // the lantern hangs from the fist and swings; its light is the jellyfish
  swingLamp(dt, t, gy) {
    const g = this.rig,
      h = g.lampP;
    const dn = vmulTo(HC_D, this.hang.step(h, dt, gy + 0.07, g.bulk), -1),
      qf = qmulTo(HC_QF, qfromToTo(HC_QF, HC_Y, dn), qaxisTo(HC_QY, 0, 1, 0, g.yaw + 0.4)),
      o = this.lampSays || (this.lampSays = { fear: 0, flare: 0, dead: false, voice: 0, push: null }),
      push = this.lampPush || (this.lampPush = [0, 0]);
    this.lamp.m = m4trsTo(this.lampM || (this.lampM = m4()), h, qf);
    o.fear = this.fear;
    o.flare = this.lampOn > 1 ? this.lampOn - 1 : 0;
    o.dead = this.lampOn < 0.4;
    o.voice = typeof Voice !== 'undefined' && Voice.loud ? Voice.loud() : 0;
    push[0] = clamp((this.hang.v[0] + this.hang.w[0]) * 0.35, -1, 1);
    push[1] = clamp((this.hang.v[2] + this.hang.w[2]) * 0.35, -1, 1);
    o.push = dt > 0 ? push : null;
    const at = vmadTo(HC_AT, h, dn, -0.176);
    this.jelly.step(qf, at, dt, t, o);
    this.flame = vadd(at, vmul(dn, this.jelly.y));
    const fl = this.jelly.glow * (1 + 0.05 * n1(t * 7.3));
    this.flick = fl;
    if (this.jelly.act) {
      this.lamp.em = 1.2 * fl * this.lampOn;
      this.jelly.act.em = 1.25 * fl * this.lampOn;
    } else this.lamp.em = 9 * fl * this.lampOn;
  }
  pommel() {
    return vadd(this.sp, qrot(this.sq, [0, 0, -0.223]));
  }
  hangChain(dt, gy) {
    const c = this.chain;
    if (!c || !c.act) return;
    const g = this.rig,
      P = g.P,
      ring = g.attachTo(HC_RING, 1, HC_HIP),
      legs = HC_LEGS;
    legs[0][0] = P[18];
    legs[0][1] = legs[1][0] = P[19];
    legs[1][1] = P[20];
    g.attachTo(legs[2][0], 1, HC_WAIST);
    g.attachTo(legs[2][1], 1, HC_SEAT);
    if (this.line) {
      // paid out: hip to hand hangs, hand to anchor is what the cast says it is
      c.len = max(0.75, vdist(ring, g.swordP) * 1.12);
      c.step(ring, g.swordP, dt, gy, legs);
      c.lay([c.p, this.line], this.spin || 0);
    } else {
      const e = this.pommel();
      c.len = max(1.22, vdist(ring, e) * 1.02);
      c.step(ring, e, dt, gy, legs);
      c.lay([c.p]);
    }
  }
  finish() {
    for (const c of this.cloths) c.upload();
  }
  // point u metres up the blade, wherever the anchor is
  blade(u) {
    return this.sp ? vadd(this.sp, qrot(this.sq, [0, 0, u])) : vmad(this.rig.swordP, this.rig.swordD, u);
  }
}

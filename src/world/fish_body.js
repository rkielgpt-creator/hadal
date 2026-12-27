// ───────────────────────── fish: their bodies, and the light on them. How they live is in fish.js ─────────────────────────
// Nothing here is baked. A kind of fish is a few outlines (FISHES), turned into one small mesh and a coarse one beside it, and all fish of a kind are
// drawn together, one instance each. The vertex shader makes them swim: a wave runs down the spine and grows to the tail, and the body bends into its turns.
// The flanks are what they are on real fish, thousands of small upright mirrors: they give back the dark water, until the fish rolls and all of them find the light at once.
// Lengths are in lengths of the fish, z to the front: the snout is at 0.5, the tips of the tail at -0.5.
// body: how much of the length is body, the rest is tail. top, low, wide: how far it reaches up, down and to the side, at so much of the way from the snout to the root of the tail.
// fins: { root: from, to; tips: a line from the first ray's tip to the last one's; pair: one on each side }, all [z, y] or [x, y, z]; tail: { up, low, fork, round }
// back, flank, belly, fin: colours. silver 0 to 1, rough, play (of colour across the silver), scales (to a length), eye [z, y, r], gill: how far behind the eye the head ends
// glow: a colour it shines with by itself; lit: [from inside the belly, from the cracks between its scales, from a row of lights along its side], womb: where that belly is and how short, lamps: lights to a length; gems: some scales shine; bars: dark bands [strength, to a length]
const FISHES = {
  // the open sea's own coin: slender, all flash
  sprat: {
    size: 0.21,
    body: 0.83,
    top: [[0, 0.004], [0.04, 0.026], [0.12, 0.052], [0.28, 0.083], [0.45, 0.09], [0.65, 0.071], [0.85, 0.041], [1, 0.032]],
    low: [[0, 0.009], [0.04, 0.032], [0.12, 0.06], [0.28, 0.096], [0.45, 0.108], [0.65, 0.085], [0.85, 0.044], [1, 0.032]],
    wide: [[0, 0.004], [0.04, 0.019], [0.12, 0.036], [0.28, 0.049], [0.45, 0.049], [0.65, 0.036], [0.85, 0.016], [1, 0.003]],
    fins: [
      { root: [[0.1, 0.083], [-0.02, 0.08]], tips: [[0.045, 0.168], [0.0, 0.142], [-0.055, 0.105]] },
      { root: [[-0.14, -0.071], [-0.27, -0.045]], tips: [[-0.18, -0.118], [-0.24, -0.088], [-0.3, -0.066]] },
      { root: [[0.02, 0.03, -0.092], [0.018, -0.02, -0.092]], tips: [[0.03, -0.03, -0.14], [0.026, -0.05, -0.118]], pair: 1 },
      { root: [[0.038, 0.3, -0.05], [0.036, 0.275, -0.066]], tips: [[0.075, 0.17, -0.1], [0.06, 0.185, -0.12], [0.045, 0.2, -0.118]], pair: 1 },
    ],
    tail: { up: 0.142, low: 0.15, fork: 0.1, round: 0 },
    back: [0.012, 0.05, 0.062],
    flank: [0.86, 0.93, 0.95],
    belly: [0.78, 0.82, 0.8],
    fin: [0.2, 0.27, 0.27],
    silver: 0.94,
    rough: 0.24,
    play: 0.5,
    scales: 38,
    eye: [0.432, 0.008, 0.021],
    gill: 0.1,
  },
  // candlefish: so full of oil that one will burn on a pin. What it ate last shines through it, and the bones stand dark in front
  candle: {
    size: 0.25,
    body: 0.76,
    top: [[0, 0.006], [0.05, 0.036], [0.14, 0.068], [0.28, 0.088], [0.45, 0.08], [0.65, 0.057], [0.85, 0.034], [1, 0.026]],
    low: [[0, 0.012], [0.05, 0.04], [0.14, 0.074], [0.28, 0.1], [0.45, 0.088], [0.65, 0.058], [0.85, 0.034], [1, 0.026]],
    wide: [[0, 0.006], [0.05, 0.026], [0.14, 0.046], [0.28, 0.053], [0.45, 0.044], [0.65, 0.028], [0.85, 0.013], [1, 0.003]],
    fins: [
      { root: [[0.16, 0.08], [-0.02, 0.058]], tips: [[0.09, 0.215], [-0.02, 0.2], [-0.12, 0.145]], cols: 4, rays: 13 },
      { root: [[-0.03, -0.062], [-0.17, -0.038]], tips: [[-0.09, -0.165], [-0.17, -0.15], [-0.25, -0.1]], cols: 4, rays: 13 },
      { root: [[0.026, 0.12, -0.092], [0.022, 0.08, -0.088]], tips: [[0.05, 0.0, -0.19], [0.04, 0.0, -0.15]], pair: 1, rays: 5 },
      { root: [[0.044, 0.29, -0.028], [0.042, 0.26, -0.056]], tips: [[0.13, 0.17, -0.05], [0.115, 0.15, -0.09], [0.08, 0.16, -0.115]], pair: 1, rays: 9 },
    ],
    tail: { up: 0.13, low: 0.135, fork: 0.045, round: 0, rays: 23 },
    back: [0.1, 0.075, 0.036],
    flank: [0.74, 0.62, 0.42],
    belly: [0.8, 0.62, 0.36],
    fin: [0.42, 0.32, 0.17],
    glow: [2.6, 0.98, 0.2],
    lit: [0.95, 0, 0],
    womb: [0.16, 6.2],
    silver: 0.42,
    rough: 0.34,
    play: 0.2,
    scales: 34,
    eye: [0.425, 0.014, 0.027],
    gill: 0.105,
  },
  // the wrack's own: deep, slow and golden, with a few scales along its side that are blue by themselves
  wrack: {
    size: 0.29,
    body: 0.79,
    top: [[0, 0.006], [0.05, 0.052], [0.14, 0.112], [0.3, 0.172], [0.47, 0.176], [0.67, 0.13], [0.86, 0.064], [1, 0.052]],
    low: [[0, 0.014], [0.05, 0.05], [0.14, 0.106], [0.3, 0.16], [0.47, 0.168], [0.67, 0.13], [0.86, 0.064], [1, 0.052]],
    wide: [[0, 0.008], [0.05, 0.03], [0.14, 0.054], [0.3, 0.068], [0.47, 0.062], [0.67, 0.042], [0.86, 0.019], [1, 0.005]],
    fins: [
      { root: [[0.25, 0.15], [-0.19, 0.085]], tips: [[0.21, 0.205], [0.06, 0.235], [-0.06, 0.225], [-0.17, 0.235], [-0.27, 0.13]], cols: 6, rays: 21 },
      { root: [[0.0, -0.155], [-0.2, -0.08]], tips: [[-0.03, -0.225], [-0.14, -0.235], [-0.27, -0.13]], cols: 4, rays: 13 },
      { root: [[0.03, 0.17, -0.142], [0.028, 0.11, -0.15]], tips: [[0.05, 0.05, -0.255], [0.045, 0.02, -0.2]], pair: 1, rays: 5 },
      { root: [[0.058, 0.25, -0.03], [0.056, 0.215, -0.075]], tips: [[0.13, 0.1, -0.01], [0.12, 0.075, -0.075], [0.09, 0.12, -0.13]], pair: 1, rays: 9 },
    ],
    tail: { up: 0.15, low: 0.15, fork: 0.055, round: 0, rays: 17 },
    back: [0.15, 0.07, 0.018],
    flank: [0.78, 0.38, 0.075],
    belly: [0.88, 0.56, 0.18],
    fin: [0.6, 0.25, 0.045],
    glow: [0.05, 0.9, 1.9],
    gems: 0.7,
    bars: [0.32, 3.1],
    silver: 0.46,
    rough: 0.33,
    play: 0.16,
    scales: 27,
    eye: [0.4, 0.03, 0.026],
    gill: 0.135,
  },
  // cinders: black as slag, all jaw in front, and the heat they live in shows between their scales
  cinder: {
    size: 0.23,
    body: 0.84,
    top: [[0, 0.012], [0.05, 0.05], [0.13, 0.092], [0.27, 0.122], [0.44, 0.105], [0.64, 0.062], [0.85, 0.032], [1, 0.024]],
    low: [[0, 0.022], [0.05, 0.075], [0.13, 0.135], [0.27, 0.158], [0.44, 0.115], [0.64, 0.06], [0.85, 0.031], [1, 0.024]],
    wide: [[0, 0.01], [0.05, 0.036], [0.13, 0.058], [0.27, 0.06], [0.44, 0.042], [0.64, 0.025], [0.85, 0.012], [1, 0.003]],
    fins: [
      { root: [[0.13, 0.112], [-0.02, 0.092]], tips: [[0.03, 0.235], [-0.02, 0.185], [-0.08, 0.13]], rays: 8 },
      { root: [[-0.08, -0.075], [-0.26, -0.038]], tips: [[-0.14, -0.155], [-0.22, -0.115], [-0.31, -0.07]], cols: 3, rays: 11 },
      { root: [[0.05, 0.27, -0.06], [0.046, 0.235, -0.09]], tips: [[0.12, 0.09, -0.13], [0.1, 0.1, -0.165], [0.07, 0.14, -0.17]], pair: 1, rays: 7 },
    ],
    tail: { up: 0.13, low: 0.14, fork: 0.115, round: 0, rays: 13 },
    back: [0.008, 0.008, 0.01],
    flank: [0.06, 0.058, 0.066],
    belly: [0.03, 0.022, 0.02],
    fin: [0.028, 0.02, 0.018],
    glow: [2.9, 0.62, 0.07],
    lit: [0.05, 0.9, 0.55],
    lamps: 22,
    womb: [0.2, 9],
    silver: 0.7,
    rough: 0.3,
    play: 0.1,
    scales: 24,
    eye: [0.405, 0.034, 0.024],
    gill: 0.13,
  },
  // eagle rays: they fly rather than swim, high up, and their shadows go over the ground like something else's.
  // Lengths are in spans of the wings here. front, rear, thick: at so much of the way out along a wing; tail: how long the whip is
  ray: {
    size: 2.3,
    wings: true,
    front: [[0, 0.315], [0.05, 0.3], [0.1, 0.235], [0.16, 0.205], [0.34, 0.165], [0.56, 0.095], [0.78, 0.005], [1, -0.105]],
    rear: [[0, -0.25], [0.08, -0.245], [0.16, -0.205], [0.34, -0.15], [0.56, -0.135], [0.78, -0.135], [1, -0.112]],
    thick: [[0, 0.07], [0.08, 0.062], [0.2, 0.04], [0.45, 0.022], [0.75, 0.01], [1, 0.0015]],
    tail: 1.15,
    back: [0.02, 0.028, 0.034],
    flank: [0.6, 0.66, 0.64],
    belly: [0.66, 0.68, 0.64],
    fin: [0.1, 0.12, 0.13],
    silver: 0,
    rough: 0.36,
    play: 0,
    scales: 21,
    eye: [0.232, 0.018, 0.014],
    gill: 0.1,
    gait: [0.05, 0.27, 1.5, 1],
  },
};
// ─── the outline as a smooth line through its points, which never swings past them
const fishLine = (l, s) => {
  let i = 0;
  while (i < l.length - 2 && s > l[i + 1][0]) i++;
  const [a, A] = l[i],
    [b, B] = l[i + 1],
    m = (B - A) / (b - a),
    slope = j => {
      if (j <= 0 || j >= l.length - 1) return m;
      const p = (l[j][1] - l[j - 1][1]) / (l[j][0] - l[j - 1][0]),
        q = (l[j + 1][1] - l[j][1]) / (l[j + 1][0] - l[j][0]);
      return p * q <= 0 ? 0 : (2 * p * q) / (p + q);
    },
    t = clamp((s - a) / (b - a), 0, 1),
    d = b - a;
  return A * (1 + 2 * t) * (1 - t) * (1 - t) + slope(i) * d * t * (1 - t) * (1 - t) + B * t * t * (3 - 2 * t) - slope(i + 1) * d * t * t * (1 - t);
};
// a: 0 at the back, half a turn at the belly. The sides are flatter than an ellipse, and the belly is a keel
const fishSkin = (k, s, a) => {
  const c = cos(a),
    n = sin(a),
    w = fishLine(k.wide, s) * sign(n) * pow(abs(n), 0.8) * (c < 0 ? 1 - 0.3 * c * c : 1);
  return [w, c * fishLine(c > 0 ? k.top : k.low, s), 0.5 - s * k.body];
};
const fishAlong = (l, t) => {
  const u = t * (l.length - 1),
    i = min(floor(u), l.length - 2);
  return l[i].map((x, c) => lerp(x, l[i + 1][c], u - i));
};
// nine numbers to a corner: place, normal, then what it is part of (0 body, 1 fin, 2 fin of a pair), how high on the body (-1 belly, 1 back) or which ray of the fin, and how far out on the fin
function fishMesh(k, fine) {
  if (k.wings) return rayMesh(k, fine);
  const v = [],
    ix = [],
    put = (p, n, part, h, u) => (v.push(p[0], p[1], p[2], n[0], n[1], n[2], part, h, u), v.length / 9 - 1),
    rings = fine ? [0.012, 0.05, 0.12, 0.22, 0.35, 0.5, 0.66, 0.82, 0.93, 1] : [0.02, 0.13, 0.34, 0.62, 0.87, 1],
    N = fine ? 8 : 4,
    e = 1e-3;
  rings.forEach((s, r) => {
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU,
        s0 = min(s, 1 - e),
        A = vsub(fishSkin(k, s0, a + e * 6), fishSkin(k, s0, a - e * 6)),
        B = vsub(fishSkin(k, s0 + e, a), fishSkin(k, max(s0 - e, 0), a));
      let n = vnorm(vcross(A, B));
      const p = fishSkin(k, s, a);
      if (n[0] * p[0] + n[1] * p[1] < 0) n = vmul(n, -1);
      put(p, n, 0, cos(a), s);
      if (r) {
        const j = (i + 1) % N,
          o = (r - 1) * N,
          q = r * N;
        ix.push(o + i, q + i, o + j, o + j, q + i, q + j);
      }
    }
  });
  const nose = put([0, (fishLine(k.top, 0) - fishLine(k.low, 0)) / 2, 0.5 + 0.004], [0, 0, 1], 0, 0, 0);
  for (let i = 0; i < N; i++) ix.push(nose, i, (i + 1) % N);
  // a sheet between two lines
  const sheet = (inner, outer, cols, rows, part, rays, flip) => {
    const at = v.length / 9;
    for (let c = 0; c <= cols; c++) {
      const t = c / cols,
        a = inner(t),
        b = outer(t);
      for (let r = 0; r <= rows; r++) {
        const u = r / rows,
          p = a.map((x, i) => lerp(x, b[i], i === 1 && part === 1 ? pow(u, 0.85) : u));
        put(p, part === 2 ? [flip * 0.85, 0.5, 0.15] : [1, 0, 0], part, t * rays, u);
        if (c && r) {
          const q = at + c * (rows + 1) + r;
          ix.push(q - rows - 2, q - rows - 1, q - 1, q - 1, q - rows - 1, q);
        }
      }
    }
  };
  const T = k.tail,
    z = 0.5 - k.body;
  sheet(
    t => [0, lerp(fishLine(k.top, 1), -fishLine(k.low, 1), t), z + 0.012],
    t => {
      const q = 2 * t - 1,
        y = q < 0 ? -q * T.up : -q * T.low,
        f = T.round ? -0.5 + T.round * q * q : -0.5 + T.fork * (1 - pow(abs(q), 1.25));
      return [0, y, f];
    },
    fine ? 8 : 2,
    fine ? 2 : 1,
    1,
    T.rays || 19,
  );
  for (const f of k.fins) {
    if (!fine && f.pair) continue;
    const three = p => (p.length === 3 ? [p[0], p[2], p[1]] : [0, p[1], p[0]]),
      root = f.root.map(three),
      tips = f.tips.map(three);
    for (const m of f.pair ? [1, -1] : [1]) {
      const side = l => t => {
        const p = fishAlong(l, t);
        return [p[0] * m, p[1], p[2]];
      };
      sheet(side(root), side(tips), fine ? f.cols || (f.pair ? 2 : 3) : 1, 1, f.pair ? 2 : 1, f.rays || (f.pair ? 7 : 11), m);
    }
  }
  return { v: new Float32Array(v), ix: new Uint16Array(ix), n: v.length / 9, k: ix.length };
}
// a ray: two skins between a front and a rear edge, and a whip. Here the third of the last three numbers is how far out on the wing, and the second which skin
function rayMesh(k, fine) {
  const v = [],
    ix = [],
    out = fine ? [0, 0.05, 0.1, 0.16, 0.26, 0.4, 0.56, 0.72, 0.87, 1] : [0, 0.1, 0.3, 0.65, 1],
    along = fine ? [0, 0.06, 0.18, 0.36, 0.58, 0.8, 1] : [0, 0.3, 1],
    X = [...out.slice(1).reverse().map(u => -u), ...out],
    e = 1e-3,
    at = (x, c, up) => {
      const u = min(abs(x), 1),
        z = lerp(fishLine(k.front, u), fishLine(k.rear, u), clamp(c, 0, 1));
      return [x / 2, up * (up > 0 ? 1 : 0.55) * fishLine(k.thick, u) * 2.6 * sqrt(clamp(c, 0, 1)) * (1 - clamp(c, 0, 1)), z];
    },
    put = (p, n, h, u) => (v.push(p[0], p[1], p[2], n[0], n[1], n[2], 3, h, u), v.length / 9 - 1);
  for (const up of [1, -1]) {
    const o = v.length / 9,
      N = along.length;
    X.forEach((x, i) =>
      along.forEach((c, j) => {
        const c0 = clamp(c, 0.02, 0.98),
          x0 = clamp(x, -1 + 2 * e, 1 - 2 * e),
          A = vsub(at(x0 + e, c0, up), at(x0 - e, c0, up)),
          B = vsub(at(x0, c0 + e, up), at(x0, c0 - e, up));
        let n = vnorm(vcross(A, B));
        if (n[1] * up < 0) n = vmul(n, -1);
        // the edges are round, not sharp
        if (c === 0) n = vnorm([n[0], n[1] * 0.4, 1]);
        const q = put(at(x, c, up), n, up, abs(x));
        if (i && j) ix.push(q - N - 1, q - 1, q - N, q - N, q - 1, q);
      }),
    );
  }
  const S = fine ? 9 : 3,
    M = fine ? 4 : 3,
    z0 = k.rear[0][1] + 0.05,
    o = v.length / 9;
  for (let i = 0; i <= S; i++)
    for (let m = 0; m < M; m++) {
      const t = i / S,
        a = (m / M) * TAU,
        r = 0.011 * pow(1 - t, 0.8) + 0.001;
      const q = put([cos(a) * r, sin(a) * r + 0.004, z0 - t * k.tail], [cos(a), sin(a), 0], sin(a) > -0.2 ? 1 : 0.4, 0);
      if (i) {
        const w = o + (i - 1) * M + ((m + 1) % M);
        ix.push(q - M, q, w, w, q, w + M);
      }
    }
  return { v: new Float32Array(v), ix: new Uint16Array(ix), n: v.length / 9, k: ix.length };
}
// ─── swimming. i_a: where, how long; i_b: which way it points, how far it rolls; i_c: where the beat of its tail stands, how hard it beats, how it bends, a number of its own; i_d: fins spread, light of its own
// how far from its middle any point of a body can get, in lengths of it, however it beats and turns: VS_FISH at its widest
// (a beat of 1.5 and a turn of .5, the most that Swarm.swim and put allow)
function fishReach(k, v) {
  const g = k.gait || [0.02, 0.165, 6.1, 0];
  let r = 0;
  for (let i = 0; i < v.length; i += 9) {
    const x = abs(v[i]),
      z = v[i + 2],
      s = 0.5 - z,
      t = max(-0.24 - z, 0),
      m = g[3] > 0.5 ? pow(x * 2, 1.5) * (g[0] + 1.5 * g[1]) + t * t * 0.46 + t * 0.05 : 2.1 * abs(g[0] - 0.082 * s + g[1] * s * s) + 0.5 * (s - 0.34) * (s - 0.34) + (v[i + 6] > 1.5 ? 0.12 * abs(v[i + 8]) : 0);
    r = max(r, hypot(x, v[i + 1], z) + m);
  }
  return r;
}
const VS_FISH =
  GLSL_COMMON +
  `
in vec3 a_pos;in vec3 a_nrm;in vec3 a_mat;in vec4 i_a;in vec4 i_b;in vec4 i_c;in vec4 i_d;uniform mat4 uVP;uniform vec4 uGait;
out vec3 vP;out vec3 vN;out vec3 vT;out vec3 vF;out vec3 vL;out vec3 vM;flat out vec2 vI;
void main(){vec3 p=a_pos,n=a_nrm,l,m;float s=.5-p.z;vec2 t=vec2(1.,0.);
 if(uGait.w>.5){ // wings: the beat starts at the body and runs out to the tips, which stay behind. The whip trails
  float u=abs(p.x)*2.,h=pow(u,1.5),a=i_c.x-u*uGait.z+p.z*1.4,b=uGait.x+i_c.y*uGait.y*sin(a),dy=1.5*sqrt(u)*b-h*i_c.y*uGait.y*uGait.z*cos(a);p.y+=h*b;p.x*=1.-.35*b*b*u;n.x-=sign(p.x)*dy*2.*n.y;
  float k=max(-.24-p.z,0.);p.x+=k*k*(sin(i_c.x*.7-k*3.)*.16-i_c.z*.5);p.y+=k*(sin(i_c.x-k*4.)*.05-.05*k);l=p;m=n;}
 else{
 if(a_mat.x>1.5){float k=a_mat.z,sd=sign(p.x);p.x+=sd*k*i_d.x*.075;p.z+=k*i_d.x*.05;p.y+=k*sin(i_c.x*.5+i_c.w*40.+sd)*.016*(1.-i_c.y*.6);}
 // the wave: hardly there at the head, a tenth of a length at the tail. Then the turn, which bends all of it one way
 float A=i_c.y*(uGait.x-.082*s+uGait.y*s*s),dA=i_c.y*(-.082+2.*uGait.y*s),a=i_c.x-uGait.z*s,q=s-.34,w=A*sin(a)+i_c.z*q*q,dw=dA*sin(a)-A*uGait.z*cos(a)+2.*i_c.z*q;
 if(a_mat.x>.5&&a_mat.x<1.5)w+=A*.35*a_mat.z*sin(a-1.1); // fins give way
 t=vec2(1.,dw)/sqrt(1.+dw*dw);l=vec3(w+p.x*t.x,p.y,p.z+p.x*t.y);m=vec3(n.x*t.x-n.z*t.y,n.y,n.x*t.y+n.z*t.x);}
 vec3 f=i_b.xyz,r0=normalize(vec3(f.z,0.,-f.x)+vec3(1e-5,0.,0.)),u0=cross(f,r0);float c=cos(i_b.w),k=sin(i_b.w);vec3 r=r0*c+u0*k,u=u0*c-r0*k;
 vP=i_a.xyz+i_a.w*(r*l.x+u*l.y+f*l.z);
 #ifndef DEPTH
 vN=r*m.x+u*m.y+f*m.z;vT=r*t.x+f*t.y;vF=f*t.x-r*t.y;vL=a_pos;vM=a_mat;vI=vec2(i_c.w,i_d.y);
 #endif
 gl_Position=uVP*vec4(vP,1.);}`;
const FS_FISH =
  GLSL_COMMON +
  GLSL_SEA +
  GLSL_LIGHT +
  `in vec3 vP;in vec3 vN;in vec3 vT;in vec3 vF;in vec3 vL;in vec3 vM;flat in vec2 vI;out vec4 o;
uniform vec3 uFc[5];uniform vec4 uFs;uniform vec4 uFe;uniform vec4 uFg;uniform vec3 uFb;uniform vec2 uFw;uniform vec3 uRimD[2];uniform vec3 uRimC[2];
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 V=uEye-vP;float dist=length(V);V/=dist;vec3 N=normalize(vN),T=normalize(vT),F=normalize(vF),U=cross(F,T);
 if(dot(N,V)<0.&&vM.x>.5&&vM.x<2.5)N=-N;float sd=dot(N,T)<0.?-1.:1.,vis=visAt(vP);
 vec3 alb,g=vec3(0.);vec3 M=N;float met=0.,ro=.5,thin=0.,cl=0.;
 if(vM.x>2.5){ // a ray: slate with pale rings above, white below, and thin enough at the edges for the light to come through
  vec2 q=vL.xz*uFs.w;q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),f=fract(q)-.5;float w=max(fwidth(q.x),fwidth(q.y)),nr=1.-smoothstep(.25,.8,w),r=h1(id+vI.x*13.),d=length(f+(vec2(h1(id+5.1),h1(id+9.7))-.5)*.35),sz=.13+.20*r;
  float sp=smoothstep(sz+.05+w*.5,sz-.03-w*.5,d)*(1.-.75*step(.55,r)*smoothstep(.22,.08,w)*smoothstep(sz*.55+.04,sz*.55-.04,d));sp=mix(.22,sp,nr)*smoothstep(.13,-.02,vL.z)*step(.12,r)*step(-.30,vL.z);
  float top=smoothstep(-.2,.3,vM.y),ed=smoothstep(.55,1.,vM.z),ax=abs(vL.x);
  vec3 un=uFc[2]*(1.-.55*ed);float gi=smoothstep(.022,.012,abs(ax-.062-(.1-vL.z)*.10))*smoothstep(.36,.12,abs(fract(vL.z*34.)-.5))*step(-.04,vL.z)*step(vL.z,.115);un*=1.-.8*gi*nr;un*=1.-.75*smoothstep(.006,.002,abs(vL.z-.20+ax*ax*4.))*step(ax,.045);
  alb=mix(un,mix(uFc[0]*(1.+.8*ed),uFc[1],sp),top);ro=uFs.y;cl=.45;thin=.75*smoothstep(.12,.9,vM.z);
  float el=length(vec2(vL.z-uFe.x,vL.y-uFe.y))/uFe.z;if(el<1.&&ax>.03&&ax<.09){alb=vec3(.004);ro=.1;cl=1.;}}
 else if(vM.x>.5){ // a fin: rays, and a skin between them that lets light through
  // each ray splits towards its end, and the skin hangs back between them, so the edge is ragged
  float w=fwidth(vM.y),x=fract(vM.y)-.5,u=vM.z,cr=1.-smoothstep(.28,.7,w),k=smoothstep(.40,.72,u)*.21,ray=mix(.42,1.-smoothstep(.05,.05+max(.13,w),abs(abs(x)-k)),cr),root=1.-smoothstep(.0,.26,u);
  if(u>1.-(.05+.17*x*x*4.)*(.4+.6*cr)-.05*h1(vec2(floor(vM.y),vI.x)))discard;
  alb=mix(uFc[3]*(.50+.60*ray)*(1.-.30*u),uFc[1]*.62,root*.75);met=.45*root*uFs.x;ro=.40;thin=(1.-.75*ray)*(1.-.85*root);N=normalize(N+U*x*.5*cr);}
 else{
  float t=vM.y;
  // scales lie like tiles, each over the one behind it: which one is this, and how near is the edge of the next one over it
  vec2 q=vL.zy*uFs.w;float w=max(fwidth(q.x),fwidth(q.y)),nr=1.-smoothstep(.16,.46,w),y0=floor(q.y*2.);vec2 c=vec2(-1e3,0.);
  for(int j=0;j<2;j++){float r=y0+float(j),e=q.y-r*.5,of=.5*mod(r,2.),cx=floor(q.x+sqrt(max(.25-e*e,0.))-of)+of;if(cx>c.x)c=vec2(cx,r*.5);}
  vec2 f=q-c;float rim=1.-smoothstep(.0,.20,min(length(f-vec2(1.,0.)),min(length(f-vec2(.5,.5)),length(f-vec2(.5,-.5))))-.5);
  float hd=length(vec2(vL.z-uFe.x,(vL.y+.012)*.82)),gl=uFe.w-hd,bd=vL.z>uFe.x-.012?0.:smoothstep(-.004,.004,-gl),sc=nr*bd; // bd: behind the gill cover, where the scales are
  vec3 h=vec3(h1(c+vI.x*17.),h1(c+3.7),h1(c.yx+vI.x*5.))-.5;
  float wv=sin(vL.z*31.+vI.x*9.)*.05,tb=t+wv+h.x*.16*sc,bk=smoothstep(.20,.58,tb),lo=smoothstep(-.40,-.90,t+h.y*.1*sc);
  alb=mix(uFc[1],uFc[0]*(1.25-.6*smoothstep(.5,1.,t)),bk);alb=mix(alb,uFc[2],lo);
  float bar=uFb.x*smoothstep(.35,.62,.5+.5*sin((vL.z+wv*.12)*TAU*uFb.y+vI.x*2.))*(1.-lo);alb*=1.-.86*bar;
  met=uFs.x*(1.-.86*bk)*(1.-.4*lo)*(1.-.7*bar);ro=uFs.y+.16*bk+.1*lo+.05*sin(vL.z*23.+vI.x*31.);cl=.4*bk;
  alb*=1.-.55*rim*sc;alb*=1.+.28*h.x*sc;
  M=normalize(mix(N,T*sd,.42*met)+(h.x*T*.5+h.y*U+h.z*F)*.20*sc*(.3+met)-F*(f.x*.30)*sc+U*f.y*.22*sc);
  // the head: a cover over the gills, a mouth, an eye
  float hw=1.-smoothstep(.25,.9,w*.45);if(vL.z<uFe.x+.01)alb*=1.-.7*hw*(1.-smoothstep(.0,.010,abs(gl+.003)));alb*=1.-.35*bd*hw*smoothstep(.03,.0,-gl)*step(gl,0.);
  float mo=abs(vL.y+.010+(.5-vL.z)*.42);if(vL.z>uFe.x+.022)alb*=1.-.8*hw*(1.-smoothstep(.0,.0045,mo));
  float ll=(1.-smoothstep(.02,.06,abs(t-.13)))*bd*nr*step(.4,fract(vL.z*uFs.w));alb*=1.-.4*ll;
  vec2 e=vec2(vL.z-uFe.x,vL.y-uFe.y)/uFe.z;float el=length(e);
  if(el<1.2&&abs(dot(N,T))>.25){float ew=fwidth(el),pu=1.-smoothstep(.50-ew,.54+ew,el),wh=1.-smoothstep(.96-ew,1.02+ew,el);
   alb=mix(alb*.35,mix(uFc[1]*vec3(1.,.93,.72)*(.55+.45*smoothstep(.5,.75,el)),vec3(.003),pu),wh);met=mix(met,.85*(1.-pu),wh);ro=mix(ro,.16,wh);cl=max(cl,wh);
   M=normalize(T*sd+(F*e.x+U*e.y)*.65*wh);N=mix(N,M,wh);bk=mix(bk,0.,wh);}
  // light of its own: from inside a belly the light can leave, from between the scales, or from a row of small lamps
  float bl=exp(-pow((vL.z-uFw.x)*uFw.y,2.))*smoothstep(.55,-.35,t);g+=uFc[4]*uFg.x*bl*(1.-.5*nr*step(.62,abs(fract(vL.z*26.)*2.-1.))*smoothstep(-.6,.2,t))*(.55+.45*max(dot(N,V),0.));
  {float ht=.5+.5*sin(vL.z*15.+vI.x*20.+sin(vL.y*24.+vI.x*7.)*1.8-uT*.7);g+=uFc[4]*uFg.y*mix(.17,rim*rim*(.5+max(h.y,0.)),nr)*(.10+1.5*ht*ht)*(1.-lo*.4)*bd;}
  {float lx=vL.z*uFg.w,lw=fwidth(lx),li=length(vec2((fract(lx)-.5)/uFg.w,(t+.55)*.075));float on=mix(1.-smoothstep(.0035,.0075,li),.13*smoothstep(.34,.1,abs(t+.55)),smoothstep(.2,.6,lw));g+=uFc[4]*uFg.z*on*step(vL.z,uFe.x-.05)*step(-.31,vL.z);}
  g+=uFc[4]*uFb.z*mix(.035,step(.40,h.z)*(1.-rim)*(1.-smoothstep(.16,.40,length(f))),nr)*bd*smoothstep(-.5,-.1,t);
  g*=vI.y;}
 if(vM.x>2.5)M=N;float mn=dot(M,V);if(mn<.02)M=normalize(M+V*(.03-mn));float nv=clamp(dot(M,V),.04,1.),a=max(ro*ro,.02);
 // colours that slide along the silver as it turns
 vec3 ir=.5+vec3(.30,.42,.50)*cos(TAU*(vec3(.06,.36,.62)+(1.-nv)*1.1+vM.y*.38+vI.x*.3));vec3 f0=mix(vec3(.04),alb*mix(vec3(1.),.55+.9*ir,uFs.z*step(vM.x,.5)),met),df=alb*(1.-met);
 #ifdef REFL
 float sh=vis;
 #else
 float sh=seaSh1(vP,.0016);
 #endif
 vec3 Lc=uLC*cookie(vP)*sh,H=normalize(uL+V);float nl=max(dot(N,uL),0.),ml=max(dot(M,uL),0.),bk2=max(-dot(N,uL),0.);
 vec3 col=Lc*(df*(nl+thin*bk2*.8)*.32+ml*dggx(max(dot(M,H),0.),a)*vsm(nv,ml,a)*fsch(f0,max(dot(V,H),0.))*.9);
 for(int i=0;i<uPN;i++){vec3 l=uPL[i].xyz-vP;float d2=dot(l,l),r=uPL[i].w;if(d2>r*r)continue;l/=sqrt(d2);float wn=clamp(1.-pow(d2/(r*r),2.),0.,1.);float n2=max(dot(N,l),0.),m2=max(dot(M,l),0.);vec3 h=normalize(l+V);
  col+=uPC[i].rgb*wn*wn/(d2+.09)*(df*(n2+thin*max(-dot(N,l),0.)*.8)*.32+m2*dggx(max(dot(M,h),0.),max(a,.03))*vsm(nv,m2,a)*fsch(f0,max(dot(V,h),0.)));}
 col/=1.+.16*max(col.r,max(col.g,col.b)); // a glint is bright, but it does not swallow the fish
 col+=df*mix(uAmbD,uAmbU,N.y*.5+.5)*(.18+.82*vis);
 vec3 R=reflect(-V,M);col+=textureLod(uEnv,R,ro*5.2).rgb*(.12+.88*vis)*(f0+(1.-f0)*.6*pow(1.-nv,5.)*(1.-ro));
 if(cl>0.)col+=cl*textureLod(uEnv,reflect(-V,N),1.2).rgb*(.12+.88*vis)*(.04+.96*pow(1.-max(dot(N,V),0.),5.));
 if(thin>0.)col=mix(col,textureLod(uEnv,-V,2.6).rgb*(.2+.8*vis),.42*thin); // what is behind it shows through
 #ifndef REFL
 for(int i=0;i<2;i++){float n1=max(dot(N,uRimD[i]),0.);col+=uRimC[i]*(.30+.70*vis)*n1*(df*.45+f0*.10+pow(1.-max(dot(N,V),0.),3.)*.12);}
 #endif
 col+=g;
 #ifdef REFL
 float f=1.-exp(-pow(dist*uFogD*.55,1.2));col=mix(col,fogCol(-V),f);
 #endif
 o=vec4(min(max(col,0.),vec3(60.)),0.);}`;
const FS_FISH_D = 'void main(){}';

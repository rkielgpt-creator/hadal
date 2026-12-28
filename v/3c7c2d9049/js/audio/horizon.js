// ───────────────────────── the horizon: what stands there is heard from there ─────────────────────────
// The great bell of the Sounding Stair, the cathedral, the sisters' two lights and the works of the Foundry (docs/SKYLINE.md) stand far beyond any ground that can be reached, and
// the road leads to them: so it can be followed by ear. A line of PLACES.events (score.js) with `at` is heard from so many degrees to the right of the landmark, by the numbers of
// tools/baker/models/sky_*.mjs; of several, from any one. With `end` it is the landmark itself, plainer the further along his road he is, until he stands before the real one. With
// `round` one after another is heard, as the bells are that hold up the sea when the swell comes to them. Recipes: tools/sound/recipes/horizon.mjs
const YONDER = { d: 44, up: 9, reach: 130 }; // metres: near enough to go by the ear like everything else, and how far it carries from there

Object.assign(Snd, {
  onRoad: 0, // the last room of his road that he has come to
  // the way to what stands there, as an angle over the ground. null: this place has no horizon
  bearing(at) {
    return typeof Skyline === 'undefined' || !Skyline.mesh ? null : Skyline.yaw - (at * Math.PI) / 180;
  },
  // how much of his road he has behind him, 0 to 1. A room off the road counts as the last one on it
  along() {
    const M = typeof World !== 'undefined' && World.realm,
      n = M && World.node;
    if (n && n.slot >= 0) this.onRoad = n.slot;
    return M && M.slots ? Math.min(1, this.onRoad / Math.max(1, M.slots.length - 1)) : 0;
  },
  yonder(e) {
    if (e.round) return this.rounds(e);
    const a = this.bearing(Array.isArray(e.at) ? e.at[Math.floor(Math.random() * e.at.length)] : e.at),
      v = e.end ? (1 - Skyline.gone) * (0.8 + 0.65 * this.along()) : 1;
    if (a !== null && v > 0.3) this.afar({ ...e, d: [YONDER.d, YONDER.d], y: YONDER.up, reach: YONDER.reach, v: (e.v || 1) * v }, a);
  },
  // the notes of five that belong together, in the key of the place
  FIVES: [1, 0.8909, 0.7937, 0.6674, 1.189, 0.5946],
  rounds(e) {
    const n = e.round.length,
      way = Math.random() < 0.5 ? 1 : n - 1,
      many = 2 + Math.floor(Math.random() * (n - 1));
    for (let i = 0, t = 0, k = Math.floor(Math.random() * n); i < many; i++, t += 0.8 + Math.random() * 1.3, k = (k + way) % n) {
      const r = (KEY[this.place] || 1) * this.FIVES[k % this.FIVES.length],
        bell = { n: e.n, at: e.round[k], v: (e.v || 1) * (1 - 0.08 * i), r: [r, r] };
      if (i) this.after(t, () => this.hot < 0.4 && !this.paused && this.yonder(bell));
      else this.yonder(bell);
    }
  },
  // The only lamp of the two lights goes from the one to the other on its line, and now and then it is heard all the way
  lamp: { o: [0, 0, 0] },
  lampRuns() {
    if (!Skyline.mesh || !Skyline.line) return;
    const { stay, cross } = SKYLINE,
      u = R.t % (stay + cross),
      runs = u > stay && Skyline.move(R.t);
    if (runs) {
      const [x, y, z] = Skyline.at,
        c = Math.cos(Skyline.yaw),
        s = Math.sin(Skyline.yaw),
        k = YONDER.d / Math.hypot(x, z),
        o = this.lamp.o;
      o[0] = this.pos[0] + (c * x + s * z) * k;
      o[1] = this.pos[1] + y * k;
      o[2] = this.pos[2] + (c * z - s * x) * k;
      if (!this.lampRan && u < stay + 0.2 && this.hot < 0.3 && !this.paused && this.sea > 0.5 && Skyline.gone < 0.5 && Math.random() < 0.25)
        this.play('kelpLine', { p: o, on: this.lamp, reach: YONDER.reach, v: this.sea * (1.2 + 0.7 * this.along()), r: 1, amb: true, keep: true });
    }
    this.lampRan = runs;
  },
});

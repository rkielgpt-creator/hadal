// ───────────────────────── where the story turns ─────────────────────────

// ── He wakes. First the sea, where it has no business to be. Then his rope, which lies along the ground behind him and goes off into the dark. Somebody out there pulls
// it twice. He does not know yet what that means, and neither does she; it is the first thing that happens in the game, and the Bight explains it
Scenes.add('shoal.open', {
  keeps: 1,
  sure: () => !Opt.get('risen'),
  out: 1.4,
  *play(s) { // (eight seconds and a quarter, all in all: she speaks at eight and a half)
    const p = G.player, s0 = G.lastCam, tall = Stage.w < Stage.h, z = p.pos[2];
    s.music('explore');
    G.cam.yaw = 0;
    // up from the first light to what hangs over it
    s.eye({ p: t => [s0.pos[0], s0.pos[1] + 0.5 * smooth(0, 3, t), s0.pos[2] - 0.7 * smooth(0, 3, t)], l: t => vlerp(s0.look, [0.4, 11, 9], smooth(0.1, 2.3, t)), f: t => lerp(G.cam.fov, 0.9, smooth(0, 2, t)) }, { pk: 1.2, sway: 0.004 });
    s.at(0.2, () => s.tell('One night, the sea rose into the sky and stayed there.', 2.5));
    s.at(0.6, () => G.leviathan(40, 34, 0.1, 1.1, 8, 22));
    yield 2.6;
    // the rope, from where it goes into the dark
    Rope.lay([[-0.34, -0.28], [-0.62, -1.3], [-0.2, -2.5], [0.42, -3.7], [0.3, -5.1], [-0.5, -6.6], [-0.9, -8.6], [-0.4, -11.5], [0.6, -16]].map(([x, d]) => { const q = z + d; return [x, World.height(x, q), q]; }));
    s.kept.push(() => Rope.lay(null));
    s.at(0.05, () => s.tell('The sea floor has been dry ever since.', 1.7));
    s.eye({ p: t => [lerp(0.5, 0.4, smooth(0, 3, t)), World.height(0.45, z - 4.9) + 0.4, z - 4.9], l: [tall ? -0.06 : -0.2, tall ? 0.36 : 0.46, z - 0.4], f: tall ? 0.7 : 0.58, soft: 0.2, dd: 4.6, c: [0.1, 0.12, z - 2.2] }, { pk: 1.35 });
    yield 1.2;
    // two pulls
    for (let i = 0; i < 2; i++) {
      s.snd('lineTug', [0.3, 0.1, z - 4.4], { v: 0.75, r: 0.94 });
      Rope.pull(1, 0.42);
      s.at(0.4, () => p.mo.shove(-1.6, 0.4, 0));
      yield 0.55;
    }
    // he lifts his head
    s.hero.do('rise', 8);
    s.eye('hero', { size: 'bust', from: -32, up: -3, in: 0.1, secs: 3, at: [-0.14, 0] });
    yield 1.15;
    s.free(1.35, 0);
    yield 0.6; // (by then the eye is behind him: a title does not stand on a face)
    UI.place(Regions.get('shoal').name, Regions.get('shoal').sub);
    UI.placeTime = 2.05; // (she is waiting to speak)
  },
});

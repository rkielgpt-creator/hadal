// instrument bench: one short example of each player, to be measured with tools/ear.py
#include "audio_play.h"
SOUND("t_cello") { Bow b; b.kind = 2; save(me, st(bowed(score("mf d3/2 a2/1 c3/1 ~d3/1 f2/2 r/1 f a3/1! g3/1 ~f3/1 ~e3/1 d3/3", 66), b)), {"try", -20, 2}); }
SOUND("t_violin") { Bow b; b.kind = 0; b.vib = .22f; save(me, st(bowed(score("mf a4/2 d5/1 e5/1 ~f5/2 ~e5/1 d5/1! a5/2 ~g5/1 ~f5/1 e5/3", 80), b)), {"try", -20, 2}); }
SOUND("t_viol") { Bow b; b.kind = 4; b.vib = .02f; b.bite = .8f; b.press = .7f; St s = section(score("f a2/1! e3/1! c3/.5 b2/.5 a2/1 g2/1 a2/2", 90), 4, b, .7f); save(me, s, {"try", -20, 2}); }
SOUND("t_bass") { Bow b; b.kind = 3; save(me, st(bowed(score("f d1/2 a1/2 e2/2 f#1/2", 80), b)), {"try", -20, 2}); }
SOUND("t_spic") { Bow b; b.kind = 2; b.bite = 1; b.vib = 0; St s = section(score("f d2/.25! r/.25 d2/.25 r/.25 d3/.25! r/.25 c3/.25 r/.25 a2/.25! r/.25 d2/.25 r/.25 f2/.25! r/.25 e2/.25", 60), 6, b, .7f); save(me, s, {"try", -20, 2}); }
SOUND("t_hum") { Vox v; v.type = 1; v.vib = .1f; v.effort = .3f; v.breath = .2f; v.scoop = .8f; v.glide = .14f; v.vow = "m"; save(me, st(sing(score("mp a4/2=m c5/1=m d5/3=m a4/2=m ~g4/1 a4/3=m", 72, .3f), v)), {"try", -22, 2}); }
SOUND("t_words") { Vox v; v.type = 3; St s = choir(score("mf a2/2=so a2/1=ren c3/1=val b2/2=te a2/2=mar g2/1=ra a2/3=dun", 70, .6f), 10, v, .8f, 0, true); save(me, verb(s, "nave", .35f), {"try", -20, 2}); }
SOUND("t_women") { Vox v; v.type = 0; v.vow = "ua"; St s = choir(score("mp d5/3 f5/1 e5/2 a4/2 d5/4", 60, .5f), 8, v); s.put(choir(score("mp a4/4 a4/4 a4/4", 60, .5f), 8, v)); save(me, verb(s, "cathedral", .5f), {"try", -22, 2}); }
SOUND("t_horns") { Horn h; St s = horns(score("p d2/3 f a2/1! d3/3 ff c3/2! a2/3", 72), 4, h); s.put(horns(score("p d1/3 f a1/1! d2/3 ff c2/2! a1/3", 72), 2, {230, .8f})); save(me, s, {"try", -18, 2}); }
SOUND("t_pipes") { St s; int i = 0; for (const char *k : {"principal", "stopped", "flute", "reed", "bone"}) s.put(pipe(score("f f#3/1 c#4/1 a4/2", 80), pipeOf(k)), .8f, i++ * 3.2f); save(me, s, {"try", -20, 2}); }
SOUND("t_flute") { Reedy r; save(me, st(blown(score("mf e4/2 ~g4/1 b4/2! ~a4/1 e5/3 ~d5/1 b4/3", 84), r)), {"try", -20, 2}); }
SOUND("t_bell") { save(me, st(bell(146.8f, 6)), {"try", -18, 2}); }
SOUND("t_gong") { save(me, st(gong(62, 6, .35f)), {"try", -18, 2}); }
SOUND("t_drum") { St s; s.put(drum(58, .9f, .35f)); s.put(drum(82, .6f, .5f), .8f, 1); s.put(drum(130, .35f, .8f), .6f, 1.6f); save(me, s, {"try", -14, 2}); }
SOUND("t_anvil") { St s; s.put(bank(blow(.0003f, .3f), plateM(310, 60, 1.7f, 1.6f, 4200), 2.2f)); save(me, s, {"try", -16, 2}); }
SOUND("t_creak") { save(me, st(creak(2.4f, 2.2f, pts({{0, 14}, {.8f, 60}, {1.5f, 34}, {2.4f, 90}}), pts({{0, 0}, {.1f, .7f}, {1.2f, 1}, {1.4f, .2f}, {1.7f, .9f}, {2.4f, 0}}))), {"try", -20, 2}); }
SOUND("t_rope") { save(me, st(rope(1.6f, pts({{0, 30}, {1.2f, 160}, {1.6f, 60}}), hump(.7f, 1.6f))), {"try", -22, 2}); }
SOUND("t_chain") { save(me, st(rattle("iron", 1.2f, 46, .7f, 1.6f, [](F u) { return .3f + .7f * u; })), {"try", -20, 2}); }
SOUND("t_pluck") { St s; int i = 0; for (F m : {40.f, 47.f, 52.f, 55.f, 59.f, 64.f}) s.put(pluck(m2f(m), 2.2f, .45f), .7f, i++ * .35f); save(me, s, {"try", -20, 2}); }
SOUND("t_beast") { Vox v; v.type = 3; v.size = .72f; v.effort = 1; v.breath = .5f; v.vow = "ua"; Line l = held(33, .05f, 1.6f, .9f); St s = st(sing(l, v, .4f, nullptr, pts({{0, .4f}, {.6f, 1}, {1.6f, .5f}}))); save(me, s, {"try", -16, 2}); }
SOUND("t_places") { Buf k = knock("wood", 1.2f); St s; int i = 0; for (const char *p : {"room", "open", "nave", "forest", "foundry", "bone", "void"}) s.put(verb(st(k), p, .5f, 1), 1, i++ * 3.2f); save(me, s, {"try", -20, 2}); }
SOUND("t_tune") { const char *ls[] = {"mf e3/1 a3/1 d4/1 a4/1 e5/1 b5/1", "mf a2/1 d3/1 a3/1 e4/1 a4/1 r/1", "mf c2/1 g2/1 d3/1 a3/1 e4/1 a4/1", "mf e1/1 a1/1 d2/1 g2/1 c3/1 r/1"}; for (int k = 0; k < 4; k++) { Bow b; b.kind = k; b.vib = 0; b.tune = 0; save("t_tune" + to_string(k), st(bowed(score(ls[k], 60), b)), {"try", -20, 2}); } }
int main(int c, char **v) { return bake(c, v); }

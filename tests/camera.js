// node tools/dry.mjs tests/camera.js --seed 112        REGION=kelp for one region, LOOK=1 to see the numbers
// What the camera shows, in numbers. A scripted player fights in the rooms of every region, on a phone on its side, on one held upright and on a wide
// screen: he and his foe have to be in the picture, beside each other and clear of the thumbs, and nothing may jump. Then what the eye makes room for, the
// same turn at several frame rates, the great foes, every creature's height, who is seen through, and whom the camera watches when somebody else is upon him.
const check = (ok, why) => {
  if (!ok) throw Error((G.region || 'boot') + ': ' + why);
};
window.STRICT = true;
await boot();
window.NOMEET = 1; // the first sight of a keeper has its own test (tests/meeting.js)
Work.ms = 100;
UI.start(true, 0, 112);
step(510);
G.pause = async () => {};
Opt.v.hints = Opt.v.shake = 0;
const p = G.player,
  hand = eval(await (await fetch('tests/kit/player.js')).text())({ skill: 0.6 }),
  SCREENS = { wee: [844, 390, true], port: [390, 844, true], desk: [1280, 720, false] };
const screen = k => {
  [Stage.w, Stage.h, Input.touch] = SCREENS[k];
  Input.auto = Input.touch;
};
// where a point is in the picture: [across, up, away], from -1 to 1 as far as one sees
const put = q => {
  const m = R.cam.VP, w = m[3] * q[0] + m[7] * q[1] + m[11] * q[2] + m[15];
  return w < 0.05 ? [9, 9, w] : [(m[0] * q[0] + m[4] * q[1] + m[8] * q[2] + m[12]) / w, (m[1] * q[0] + m[5] * q[1] + m[9] * q[2] + m[13]) / w, w];
};
const seen = q => abs(q[0]) < 1 && abs(q[1]) < 1;
const share = a => a.reduce((x, y) => x + y, 0) / max(1, a.length);

// ───── the great foes of the Shoal stand clear of their name and their life
const great = async () => {
  for (const k of ['wee', 'port']) {
    screen(k);
    for (const id of ['hermit', 'ondrel']) {
      Shoal[id].dead = false;
      G.restage(true);
      p.reset([0, 0, id === 'hermit' ? 49 : 88], 0);
      G.easy = 1;
      step(3);
      for (let i = 0; i < 400 && !Shoal[id].foe; i++) {
        step(1);
        await new Promise(r => setTimeout(r, 1));
      }
      const f = Shoal[id].foe;
      check(f, 'no ' + id);
      for (const o of G.foes) if (o !== f) o.dormant = true;
      if (id === 'ondrel') {
        Shoal.met = true;
        Shoal.begin(f, true);
      } else if (f.rouse) f.rouse(true);
      f.hp = f.maxHp = 1e6;
      const V = VIEW[k], ok = [];
      for (let i = 0; i < 1500; i++) {
        hand.think(null);
        step(1);
        p.hp = p.maxHp;
        p.st = max(p.st, 30);
        if (i % 30 === 0) await null;
        if (G.cine || G.rc || G.cut || p.lock !== f) continue;
        const top = put([f.pos[0], G.crownOf(f), f.pos[2]])[1], feet = put(p.pos)[1];
        ok.push(top < V.top[1] + 0.12 && feet > V.low[1] - 0.12 && seen(put(f.core())) ? 1 : 0);
      }
      if (ENV.LOOK) console.log(k, id, 'whole and clear of the bar', share(ok).toFixed(3), 'of', ok.length);
      // the hermit leaps higher than any picture, and lives between banks and columns that leave the eye little room
      check(ok.length > 300 && share(ok) > (id === 'hermit' ? 0.4 : 0.8), k + ' ' + id + ': whole only ' + share(ok) + ' of ' + ok.length);
      G.bossF = null;
      f.dormant = true;
      p.lock = null;
    }
  }
};

// ───── fights
// at most so much of the time: he is cut off, his foe is out of the picture (once the view has had time to turn to that one), or stands behind his back
// (cut: his head, his chest or his hips. feet: the place he stands on, which a wall close behind the eye takes away)
const MOST = { wee: { cut: 0.05, feet: 0.16, lost: 0.03, behind: 0.17 }, port: { cut: 0.04, feet: 0.05, lost: 0.04, behind: 0.21 }, desk: { cut: 0.03, feet: 0.1, lost: 0.05, behind: 0.24 } };
const all = {};
for (const region of ENV.REGION ? [ENV.REGION] : ['shoal', 'parish', 'kelp', 'vents']) {
  const rooms = (await hand.land(region)).slice(0, 2);
  for (const k in SCREENS) {
    screen(k);
    const T = (all[k] = all[k] || { cut: [], feet: [], lost: [], behind: [], turn: [], move: [], low: 0, in: [] });
    for (const n of rooms) {
      await hand.enter(region, n);
      let foe = null, since = 0, eye = null, yaw = 0;
      for (let i = 0; i < 1500 && hand.up(n).length; i++) {
        hand.frame(n);
        if (i % 30 === 0) await null;
        if (G.cut || G.cine || G.rc || i < 30) {
          eye = null;
          continue;
        }
        // the book takes a portrait of every new kind of creature with this camera, in the middle of a frame. The frame's own picture comes after it
        check(vdist(R.cam.pos, G.lastCam.pos) < 1e-6 && !R.noTaa, k + ': the picture would be taken from somewhere else');
        const E = R.cam.pos, P = p.rig.P, chest = put(P[3]), head = put(vadd(P[5], [0, 0.1, 0]));
        T.cut.push(seen(head) && seen(chest) && seen(put(P[1])) ? 0 : 1);
        T.feet.push(seen(put(P[0])) ? 0 : 1);
        T.low = max(T.low, World.height(E[0], E[2]) + 0.1 - E[1]);
        if (World.height(E[0], E[2]) > E[1]) T.dips = (T.dips || 0) + 1;
        T.in.push(World.blockers(E[0], E[2], 1).some(s => hypot(E[0] - s[0], E[2] - s[1]) < s[2] - 0.05 && !((s.top === undefined && s[3] < 99 ? s[3] : s.top) < E[1])) ? 1 : 0);
        const f = p.lock && !p.lock.dead ? p.lock : Input.touch ? null : hand.up(n).map(s => s.foe).filter(f => f && !f.dead && dist2(f.pos, p.pos) < 6).sort((a, b) => dist2(a.pos, p.pos) - dist2(b.pos, p.pos))[0];
        if (f) {
          const q = put(f.core());
          if (foe !== f) since = G.time;
          foe = f;
          if (G.time - since > 1.2) T.lost.push(seen(q) ? 0 : 1);
          T.behind.push(q[2] > chest[2] && abs(q[0] - chest[0]) < 0.5 * R.cam.P[0] * (0.3 / chest[2] + f.r / q[2]) ? 1 : 0);
        }
        if (eye) {
          T.turn.push(abs(wrapA(G.cam.yaw - yaw)) * 60);
          T.move.push(vdist(eye, E) * 60);
        }
        eye = E.slice();
        yaw = G.cam.yaw;
      }
    }
  }
  if (region === 'shoal') await great();
}
for (const k in all) {
  const T = all[k], most = MOST[k], top = a => a.slice().sort((x, y) => x - y)[floor(a.length * 0.999)];
  if (ENV.LOOK) console.log(k, 'frames', T.cut.length, 'cut off', share(T.cut).toFixed(3), 'feet', share(T.feet).toFixed(3), 'foe lost', share(T.lost).toFixed(3), 'behind his back', share(T.behind).toFixed(3), 'inside something', share(T.in).toFixed(3), 'turn', top(T.turn).toFixed(1), 'rad/s, eye', top(T.move).toFixed(1), 'm/s');
  check(T.cut.length > 1500, 'hardly a fight on ' + k);
  for (const w of ['cut', 'feet', 'lost', 'behind']) check(share(T[w]) < most[w] * 1.12, k + ': ' + w + ' ' + share(T[w]).toFixed(3));
  // before a cliff a glimpse through it is better than a jump (game/camera.js), but it stays a glimpse
  check(T.low <= (World.realm.v === 2 ? 0.8 : 0) && (T.dips || 0) < T.cut.length * 0.002, k + ': the eye under the ground by ' + T.low + ' in ' + T.dips + ' pictures');
  check(share(T.in) < 0.03, k + ': the eye inside something ' + share(T.in));
  check(top(T.turn) < 4.3, k + ': turns at ' + top(T.turn));
  check(top(T.move) < 45, k + ': the eye jumps, ' + top(T.move) + ' m/s');
}

// ───── what it makes room for: a wall, something low, a post far from the eye and one before it, the ground where it rises
// from here on nothing stands about but what a case puts there, on level ground
let S = [];
const level = () => 0;
Object.assign(World, { blockers: () => S, height: level });
G.beacons = [];
G.clearFoes();
{
  const F = [0, 1.5, 0];
  G.cam.thin = 1;
  const room = (s, dy = 0.1, far = 4) => ((S = s ? [Object.assign(s[0], s[1])] : []), G.room(F, 0, -1, far, dy));
  check(room() === 4, 'no room where nothing is');
  check(abs(room([[0, -3, 1], { top: 3 }]) - 1.78) < 0.01, 'through a wall: ' + room([[0, -3, 1], { top: 3 }]));
  check(room([[0, -3, 1], {}]) < 2 && room([[0, -3, 1, 99, 'wood'], {}]) < 2, 'a solid nobody measured is no wall');
  check(room([[0, -3, 1], { top: 0.6 }]) === 4 && room([[0, -3, 1, 0.6], {}]) === 4, 'stops at something low');
  check(room([[0, -1.2, 0.6], { top: 1.4 }]) < 1, 'looks over what hides him to the chest');
  check(room([[0, -1.5, 0.2], { top: 5 }]) === 4, 'stops at a post that is far from the eye');
  check(room([[0, -3.6, 0.2], { top: 5 }]) < 3.3, 'a post right before the eye');
  World.height = (x, z) => (z < -2 ? 2.4 : 0);
  check(room() < 2, 'into a bank');
  World.height = level;
}

// ───── the same turn at every frame rate
const stand = (d, a) => {
  G.foes.forEach(f => f !== mark && (f.dormant = true));
  p.reset([0, 0, 60], 0);
  step(1); // his body follows him there
  mark.pos = [sin(a) * d, 0, 60 + cos(a) * d];
  Object.assign(G.cam, EYE(), { yaw: 0, f: [p.pos[0], p.pos[1] + 1.5, p.pos[2]] });
  p.lock = mark;
};
const spawn = async (id, o = {}) => {
  const s = G.spawnFoe(id, { x: 0, z: 63, yaw: PI, seed: 5, ...o });
  for (let k = 0; k < 400 && !s.foe; k++) {
    G.serve();
    await new Promise(r => setTimeout(r, 1));
  }
  check(s.foe, 'no ' + id);
  const f = s.foe;
  f.core = () => [f.pos[0], f.pos[1] + 1, f.pos[2]]; // it is never stepped here, so its limbs are still where they were made
  return f;
};
let mark = await spawn('chorister');
for (const k in SCREENS) {
  screen(k);
  Input.auto = false;
  const runs = [30, 60, 120, 0].map(hz => {
    stand(3.4, 2.4);
    let t = 0;
    const at = [];
    for (let i = 0; t < 2.5; i++) {
      const dt = hz ? 1 / hz : [1 / 24, 1 / 60, 1 / 90][i % 3];
      G.time += dt;
      G.camera(dt, dt, hand.I);
      t += dt;
      if (at.length < 3 && t >= [0.5, 1, 2.4][at.length] - 1e-6) at.push([G.cam.yaw, G.cam.d, G.cam.pitch + G.cam.tilt]);
    }
    return at;
  });
  const [a, b] = [0, 2].map(i => max(...runs.map(r => abs(wrapA(r[i][0] - runs[1][i][0])))));
  if (ENV.LOOK) console.log(k, 'the same turn at 30, 60, 120 Hz and uneven:', runs.map(r => r.map(q => q.map(x => x.toFixed(2)).join(' ')).join(' | ')).join('   '));
  check(a < 0.3 && b < 0.05, k + ': another view at another frame rate ' + [a, b]);
  check(max(...runs.map(r => abs(r[2][1] - runs[1][2][1]))) < 0.15, k + ': another distance at another frame rate');
  const q = put(vadd(mark.pos, [0, 1.1, 0]));
  check(seen(q) && abs(wrapA(runs[1][2][0] - 2.4)) < 0.7, k + ': did not turn to the foe');
}

// ───── nobody watched, and his back to a wall: the eye goes round him to where there is room, on the side that keeps his foe in the picture. Not while the player looks
for (const by of [1, -1]) {
  stand(3, by * 0.9);
  p.lock = null;
  p.aimF = mark;
  p.wary = 9;
  const go = cx => {
    Object.assign(G.cam, EYE(), { idle: 2, f: [p.pos[0], p.pos[1] + 1.5, p.pos[2]] });
    S = [Object.assign([0, 56.4, 2.6], { top: 6 })];
    for (let i = 0; i < 150; i++) {
      G.time += 1 / 60;
      G.camera(1 / 60, 1 / 60, { ...hand.I, cx: i % 20 ? 0 : cx });
    }
    return [G.cam.yaw, G.cam.d];
  };
  const [yaw, d] = go(0);
  if (ENV.LOOK) console.log('his back to a wall, his foe at', by * 0.9, 'the view goes to', yaw.toFixed(2), 'and stands', d.toFixed(2), 'm off');
  check(yaw * by > 0.5 && d > 2.6, 'jammed between him and the wall ' + [yaw, d]);
  check(abs(go(0.002)[0]) < 0.1, 'takes the view out of his hands');
}
S = [];
p.aimF = null;
p.wary = 0;

// ───── every creature: how high it is, and whether it is in the picture whole
const kinds = [...new Set(Object.values(Regions.defs).flatMap(d => Object.keys(d.foes || {})))];
check(kinds.length > 6, 'who lives here? ' + kinds);
screen('wee');
Input.auto = false;
for (const id of kinds) {
  G.clearFoes();
  mark = await spawn(id);
  stand(3, 0.4);
  mark.dormant = true;
  for (let i = 0; i < 180; i++) {
    G.time += 1 / 60;
    G.camera(1 / 60, 1 / 60, hand.I);
  }
  const high = G.crownOf(mark) - mark.pos[1], top = put([mark.pos[0], mark.pos[1] + high, mark.pos[2]]), feet = put(p.pos);
  if (ENV.LOOK) console.log(id, 'high', high.toFixed(2), 'its crown at', top[1].toFixed(2), 'his feet at', feet[1].toFixed(2), 'from', G.cam.d.toFixed(1), 'm');
  check(high > 0.5 && high < 12, id + ' is ' + high + ' m high'); // the saint hangs up in the roof before he comes down
  check(top[1] < 0.8 && feet[1] > -1, id + ': not both of them whole ' + [top[1], feet[1]]);
  mark.dormant = false;
}

// ───── who stands in the eye's way is seen through, and whole again when he has left it
screen('wee');
Input.auto = false;
mark = await spawn('chorister');
const other = await spawn('chorister', { x: 6, z: 66 });
other.dormant = false;
const look = n => {
  for (let i = 0; i < n; i++) {
    G.time += 1 / 60;
    G.camera(1 / 60, 1 / 60, hand.I);
  }
};
stand(3, 0);
other.dormant = false;
look(120);
const E = R.cam.pos.slice();
other.pos = vlerp([E[0], p.pos[1], E[2]], p.pos, 0.45);
look(30);
check(other.sheer > 0.5 && other.acts.every(a => a.sheer === other.sheer), 'somebody bars the view: ' + other.sheer);
check(!mark.sheer, 'the foe he watches is glass');
other.pos = [6, p.pos[1], 66];
look(90);
check(!other.sheer && other.acts.every(a => !a.sheer), 'stays glass');
// so does scenery, but not what lies on the ground, what is behind them, and nothing at all in a scene
const bars = (x, y, z, a, b, c) => Batches.bars([x, y, z, a, b, c], 0, ...R.cam.pos), mid = vlerp(R.cam.pos, p.pos, 0.5);
check(R.way[3] > 0.5 && R.way[7] > 0.5, 'nothing would open: ' + [...R.way]);
check(bars(mid[0], 1.5, mid[2], 0.3, 1, 0.3) && bars(mid[0], 3, mid[2], 1.5, 1.6, 0.1), 'a trunk or a wreck stays shut');
check(!bars(mid[0], p.pos[1] - 0.1, mid[2], 0.6, 0.1, 0.6), 'opens the ground');
check(!bars(p.pos[0], 1.5, p.pos[2] + 6, 0.5, 1.5, 0.5) && !bars(p.pos[0] + 5, 1.5, mid[2], 0.5, 1.5, 0.5), 'opens what is not in the way');
G.cine = { t: 0, d: 9, f: () => ({ p: [0, 2, 50], l: [0, 1, 60] }) };
look(1);
check(!R.way[3] && !R.way[7], 'scenery opens in a scene');
G.cine = null;

// ───── under a thumb the camera looks for the foe by itself. Somebody who is upon him comes before one far off, unless he chose that one
Input.auto = true;
const upon = secs => {
  stand(6, 0);
  mark.state = other.state = 'fight';
  mark.dormant = other.dormant = false;
  G._sw = -9;
  if (secs) G._sw = G.time;
  G.jostle = 0;
  for (let i = 0; i < 45; i++) {
    G.raw = 1 / 60;
    G.time += 1 / 60;
    mark.pos = [p.pos[0], p.pos[1], p.pos[2] + 6];
    other.pos = [p.pos[0] + 1.6, p.pos[1], p.pos[2] + 0.5];
    G.steer({ ...hand.I }, p);
  }
  return p.lock;
};
check(upon() === other, 'looks past the one who is upon him');
check(upon(1) === mark, 'does not leave him the foe he chose');
console.log('camera', Object.keys(all).map(k => k + ' ' + all[k].cut.length).join(', '), 'frames of fights,', kinds.length, 'creatures: ok');

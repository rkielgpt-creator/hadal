// node tools/pg.mjs "dev.html?manual" 640x360 tools/tests/engine.mjs shots/e_      everything Keel promises, in one browser: pictures of the first level, the bot
// (RUNS=3 times), travel and leaks, packs. ONLY=look,replay,travel,assets picks some. One session, because browsers queue on this machine
import fs from 'fs';
const LOOK = `window.MANUAL=1;window.FORCE_Q=1;await App.boot();App.qmode=1;R.lodK=1;R.Q.px=2e6;App.resize(true);document.querySelector('#fade').style.transition='none';const step=(n,dt=1/60)=>{for(let i=0;i<n;i++)G.update(dt);};const F=[];const snap=()=>{R.render(G.player.pos);gl.finish();F.push(App.cv.toDataURL('image/jpeg',.88));};const O=()=>Shoal.ondrel.foe;Snd.play=()=>{};
step(60);snap();UI.start(true);step(520);G.player.reset([1.1,0,14.8],.1);step(250);snap();G.player.reset([0,0,49],0);G.player.inv=1e9;step(200);snap();for(const s of [Shoal.c1,Shoal.c2,Shoal.c3,Shoal.hermit])if(s.foe){s.foe.hp=0;s.foe.die({});}step(420);G.keep(G.beacons[1]);G.beacons[1].on=1;G.player.reset([0,0,70.4],0);step(90);snap();G.use();step(610);snap();step(320);snap();
return {F,say:'statics '+World.statics.length+' foes '+G.foes.length+' mode '+G.mode+' gl '+gl.getError()+' err '+(App.err||0)};`;
export default async o => {
  const { p, js } = o, only = (process.env.ONLY || 'look,replay,travel,assets').split(','), prefix = process.argv[5] || 'shots/e_';
  for (const t of only) {
    console.log('\n── ' + t); await p.reload();
    if (t === 'look') { const r = await js(LOOK); r.F.forEach((f, i) => fs.writeFileSync(`${prefix}${String(i).padStart(3, '0')}.jpg`, Buffer.from(f.split(',')[1], 'base64'))); console.log(r.say); continue; }
    try { await (await import(`./${t}.mjs`)).default(o); } catch (e) { console.log('ERR in ' + t, (e.stack || e.message).slice(0, 900)); }
  }
};

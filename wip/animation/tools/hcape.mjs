// a Hollow and his cape. WHO, ACT = stand | walk | run | <move>, A: camera's angle from behind him
const E = process.env, who = E.WHO || 'last', act = E.ACT || 'walk';
export default [{ alone: true, name: 'hc', size: [+(E.W || 300), +(E.HT || 340)], cols: +(E.COLS || 8), n: +(E.N || 8), every: +(E.EVERY || 6), from: 0, at: [1.1, 14.5, 0.1], world: 1, light: !!+(E.LIGHT || 1), cam: [+(E.A || 0), +(E.D || 2.8), +(E.HC || 1.5), +(E.L || 0.9)], follow: () => window.xF || G.player,
  setup: eval(`async p=>{ p.inv=1e9; p.reset([1.1,World.height(1.1,14.5),14.5],0);
    G.spawnFoe('hollow',{x:1.1,z:18,yaw:0,seed:5,trait:false,who:'${who}'});
    let f=null; for(let i=0;i<900&&!f;i++){G.serve&&G.serve();await new Promise(r=>setTimeout(r,10));f=G.foes[0]}
    window.xF=f; f.mind.think=()=>null; f.mind.sense=()=>0; f.roused=false; f.set('calm'); f.clip=null; f.yaw=0;
    const v={stand:0,walk:1.3,run:3.4}['${act}']; window.xV=v===undefined?0:v;
    f.calm=function(){const w=this.want;w.x=0;w.z=window.xV;w.yaw=0;if(this.clip&&this.ct>=this.clip.dur)this.clip=null}; for(let i=0;i<${+(E.FROM || 90)};i++){p.inv=9;G.update(1/60)} }`),
  each: eval(`(i,I,p)=>{const f=window.xF; p.inv=9; if(i===1&&${!['stand', 'walk', 'run'].includes(act)}) { f.set('fight'); f.perform('${act}'); } }`) }];

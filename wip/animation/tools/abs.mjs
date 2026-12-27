// one move of the Abbess as a strip: MOVE=sweep FROM=0 EVERY=6 N=16 A=0.6 (angle) D=10 HC=3.4 L=2.4 P2=0
const E = process.env, W = +(E.W || 200), HT = +(E.HT || 300);
export default (E.MOVE || 'sweep').split(',').map((k, ix) => {
  const setup = eval(`async p=>{ p.inv=1e9; p.reset([1.1,World.height(1.1,14.5),14.5],0);
    const s=G.spawnFoe('abbess',{x:1.1,z:${+(E.Z || 19)},yaw:Math.PI});
    let f=null; for(let i=0;i<900&&!f;i++){G.serve&&G.serve();await new Promise(r=>setTimeout(r,10));f=G.foes[0]}
    window.xF=f; f.dormant=false; f.y=0; f.set('hunt'); f.think=()=>{}; f.cool=1e9; f.say=1e9; f.veil.reset(); (f.gown?f.gown.fresh():f.str.forEach(q=>q.fresh=true));
    f.hp=f.maxHp=1e5; f.pos=[1.1,60,${+(E.Z || 19)}]; f.gy=60; f.yaw=Math.PI; const P2=${+(E.P2 || 0)}; if(P2){f.phase2=1;f.p2=1}
    for(let i=0;i<150;i++){p.inv=9;p.pos=[1.1,World.height(1.1,14.5),14.5];G.update(1/60);if(!${+(E.FREE || 0)}){f.pos[0]=1.1;f.pos[2]=${+(E.Z || 19)}}}
    const k='${k}';
    if(k==='open')f.breakOpen(); else if(k==='reel'){f.set('reel');f.clipSet('reel',14)} else if(k==='die')f.die(); else if(k==='phase'){f.set('phase');f.clipSet('phase',6)} else if(k==='intro')f.intro(); else if(k==='bless'){f.set('bless');f.clipSet('bless',4)}
    else if(/^hurt/.test(k)) f.hurt(5,5,{p:f.core(),dir:({hurtB:[0,0,-1],hurtL:[1,0,0],hurtR:[-1,0,0]})[k]||[0.2,0,1],heavy:true});
    else if(k==='rip'){f.breakOpen();for(let i=0;i<90;i++){p.inv=9;G.update(1/60)}f.onRiposte()}
    else if(k!=='hunt') f.attack(k);
    if(${+(E.SKIP || 0)}) for(let i=0;i<${+(E.SKIP || 0)}*60;i++){p.inv=9;G.update(1/60)}
  }`);
  return { alone: true, name: `s${String(ix).padStart(2, '0')}_${k}`, size: [W, HT], cols: +(E.COLS || 8), n: +(E.N || 16), every: +(E.EVERY || 6), from: 0, at: [1.1, 14.5, 0.1], fov: +(E.FOV || 0.62), world: 1, fixed: +(E.FIXED || 0), cam: [+(E.A || 0.6), +(E.D || 10), +(E.HC || 3.4), +(E.L || 2.4)], follow: () => window.xF || G.player, setup, each: eval(`(i,I,p)=>{p.inv=9;${E.EACH || ''}}`) };
});

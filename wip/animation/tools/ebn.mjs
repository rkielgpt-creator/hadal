// one move of the new Saint Ebb as a strip: MOVE=left,right,both,knees,bow,swing,spin,walk,stun,cut,die,sleep,down,spit,hurt EVERY=6 N=16 A=0.6 D=14 HC=3.4 L=2.4 CUTS=0
const E = process.env, W = +(E.W || 240), HT = +(E.HT || 300), Z = +(E.Z || 20);
export default (E.MOVE || 'left').split(',').map((k0, ix) => {
  const [k, aa, dd, nn, ee, pre] = k0.split(':');
  const setup = eval(`async p=>{ p.inv=1e9; p.reset([1.1,World.height(1.1,14.5),14.5],0);
    const s=G.spawnFoe('ebb',{x:1.1,z:${Z},yaw:Math.PI});
    let f=null; for(let i=0;i<900&&!f;i++){G.serve&&G.serve();await new Promise(r=>setTimeout(r,10));f=G.foes[0]}
    window.xF=f; Math.random.seed && Math.random.seed(${+(E.SEED || 5)});
    G.bossBegin=()=>{}; Story.bark=()=>{}; if(typeof Fish!=="undefined"){}; 
    f.hp=f.maxHp=1e5; f.pos=[1.1,60,${Z}]; f.gy=60; f.yaw=Math.PI;
    const k='${k}';
    window.xStay=()=>{ if(!${+(E.FREE || 0)}&&f.state==='walk'){f.pos[0]=1.1;f.pos[2]=${Z};f.hub=[1.1,${Z}];f.pull=0;f.vel=[0,0]} };
    const st=()=>{p.inv=9;p.hp=100;if(!p.held)p.pos=[1.1+${+(E.PX || 0)},60,14.5+${+(E.PZ || 0)}-(far?12:0)];G.update(1/60);window.xStay()};
    window.xHero=()=>{if(p.held)return;p.inv=9;p.hp=100;p.pos=[1.1+${+(E.PX || 0)},60,14.5+${+(E.PZ || 0)}-(k==='sleep'?12:0)]};
    const far=k==='sleep'||k==='down'; if(!far) f.rest(99); else window.xFar=1;
    for(let c=0;c<${+(E.CUTS || 0)};c++){ f.cool=0; f.cut(c); for(let i=0;i<30;i++)st(); f.rest(99); }

    if(${+(E.HALF || 1)}===2){ f.phase2=true; f.cuts=3; f.hp=f.maxHp*0.5; f.asked=1; for(let c=0;c<3;c++) f.snap(c); f.now=f.self; f.self.begin(f.yaw); f.self.meld=null; f.self.sure=${+(E.SURE || 0.3)}; f.skiff.t=9; f.boat.hide=true; for(const h of f.haul) h.act.hide=true; f.warm=1; f.rest(99); }
    ${E.INIT || ''}
    for(let i=0;i<${pre || +(E.PRE || 150)};i++)st();
    if(k==='down') f.begin(); else if(k==='turn'){ f.hoist(); } else if(k==='lamp'){ f.wind('left'); for(let i=0;i<60;i++)st(); p.inv=0; if(!f.has) f.seize(); }
    else if(f.now===f.self&&['left','right','both','drop','sweep','stamp'].includes(k)) f.wind(k);
    else if(typeof EBB_MOVES!=='undefined'&&EBB_MOVES[k]&&!['sleep','hang','sag'].includes(k)) f.wind(k);
    else if(k==='stun'){f.parried()} else if(k==='cut'){f.cool=0;f.onHook()} else if(k==='die'){f.die()} else if(k==='spit'){f.parried();for(let i=0;i<60;i++)st();f.onRiposte()}
    else if(/^hurt/.test(k)) f.hurt(20,5,{p:f.core(),dir:({hurtB:[0,0,-1],hurtL:[1,0,0],hurtR:[-1,0,0]})[k]||[0.2,0,1],heavy:true});
    if(${+(E.SKIP || 0)}) for(let i=0;i<${+(E.SKIP || 0)}*60;i++)st();
  }`);
  return { alone: !+(E.HERO || 0), name: `s${String(ix).padStart(2, '0')}_${k}`, size: [W, HT], cols: +(E.COLS || 8), n: +(nn || E.N || 16), every: +(ee || E.EVERY || 6), from: 0, at: [1.1, 14.5, 0.1], fov: +(E.FOV || 0.62), world: 1, fixed: +(E.FIXED || 0), cam: [+(aa || E.A || 0.6), +(dd || E.D || 16), +(E.HC || 3.6), +(E.L || 3)], follow: () => window.xF || G.player, setup, each: eval(`(i,I,p)=>{window.xHero();window.xStay();${E.EACH || ''}}`) };
});

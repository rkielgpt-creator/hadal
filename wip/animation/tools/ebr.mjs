// Saint Ebb in his own room and light: MOVE=left,... HERO=1 A D HC L as in ebn.mjs. Camera: A from behind the hero (0 = the hero's view of him)
const E = process.env, W = +(E.W || 480), HT = +(E.HT || 300);
export default (E.MOVE || 'left').split(',').map((k0, ix) => {
  const [k, aa, dd, nn, ee] = k0.split(':');
  const setup = eval(`async p=>{ p.inv=1e9; G.pause=async()=>{}; if(Opt.v) Opt.v.hints=0;
    if(G.region!=='parish'){ await G.travel('parish',{land:true,seed:112}); await App.follow; }
    await World.jump('parish.lair',112); await App.follow; for(let i=0;i<60;i++)G.update(1/60);
    let f=null; for(let i=0;i<900&&!f;i++){G.serve&&G.serve();await new Promise(r=>setTimeout(r,10));f=G.foes.find(q=>q.kindName==='ebb')}
    window.xF=f; Math.random.seed && Math.random.seed(${+(E.SEED || 5)});
    G.bossBegin=()=>{}; Story.bark=()=>{}; G.cut=false;
    f.hp=f.maxHp=1e5; const k='${k}', H=f.home, far=k==='sleep'||k==='down';
    const R0=${+(E.R0 || 5.5)}, a0=${+(E.A0 || 0)};
    window.xHome=[H.x,H.z];
    window.xStay=()=>{ if(!${+(E.FREE || 0)}&&f.state==='walk'){f.pos[0]=H.x;f.pos[2]=H.z;f.hub=[H.x,H.z];f.pull=0;f.vel=[0,0]} };
    const put=(d)=>{const x=H.x+Math.sin(a0)*d,z=H.z+Math.cos(a0)*d; p.inv=9;p.hp=100;p.dead=false; if(!${+(E.FREEHERO || 0)}||d>9){p.pos=[x,World.height(x,z),z];p.yaw=a0+Math.PI;}};
    window.xFin=0; window.xHero=()=>(p.held||window.xFin)?0:put(k==='sleep'?14:R0);
    const st=()=>{if(!p.held)put(far?14:R0);G.update(1/60);window.xStay()};
    p.reset([H.x+Math.sin(a0)*(far?14:R0),0,H.z+Math.cos(a0)*(far?14:R0)],a0+Math.PI);
    f.yaw=a0; if(!far) f.rest(99);
    for(let c=0;c<${+(E.CUTS || 0)};c++){ f.cool=0; f.cut(c); for(let i=0;i<30;i++)st(); f.rest(99); }

    if(${+(E.HALF || 1)}===2){ f.phase2=true; f.cuts=3; f.hp=f.maxHp*0.5; f.asked=1; for(let c=0;c<3;c++) f.snap(c); f.now=f.self; f.self.begin(f.yaw); f.self.meld=null; f.self.sure=${+(E.SURE || 0.3)}; f.skiff.t=9; f.boat.hide=true; for(const h of f.haul) h.act.hide=true; f.warm=1; f.rest(99); }
    ${E.INIT || ''}
    if(${+(E.GAME || 0)}) G.lockOn(f);
    for(let i=0;i<${+(E.PRE || 150)};i++)st();
    if(k==='down') f.begin(); else if(k==='turn'){ f.hoist(); } else if(k==='lamp'){ f.wind('left'); for(let i=0;i<60;i++)st(); p.inv=0; if(!f.has) f.seize(); }
    else if(f.now===f.self&&['left','right','both','drop','sweep','stamp'].includes(k)) f.wind(k);
    else if(EBB_MOVES[k]&&!['sleep','hang','sag'].includes(k)) f.wind(k);
    else if(k==='stun'){f.parried()} else if(k==='cut'){f.cool=0;f.onHook()} else if(k==='die'){f.die()} else if(k==='fin'){ f.parried(); for(let i=0;i<60;i++)st(); window.xFin=1; const q=f.pos, a=f.turned; p.reset([q[0]+Math.sin(a)*1.95,World.height(q[0],q[2]),q[2]+Math.cos(a)*1.95],a+Math.PI); p.st=100; if(${+(E.KILL||0)}) f.hp=1; p.press('atk'); } else if(k==='spit'){f.parried();for(let i=0;i<60;i++)st();f.onRiposte()}
    if(${+(E.GAME || 0)}) { G.lockOn(f); }
    if(${+(E.SKIP || 0)}) for(let i=0;i<${+(E.SKIP || 0)}*60;i++)st();
  }`);
  return { game: +(E.GAME || 0), alone: !+(E.HERO || 0), name: `s${String(ix).padStart(2, '0')}_${k}`, size: [W, HT], cols: +(E.COLS || 4), n: +(nn || E.N || 8), every: +(ee || E.EVERY || 14), from: 0, at: [1.1, 14.5, 0.1], fov: +(E.FOV || 0.75), world: 1, light: !!+(E.LIGHT || 0), fixed: 1, cam: [+(E.A0 || 0) + Math.PI + +(aa || E.A || 0.35), +(dd || E.D || 13), +(E.HC || 2), +(E.L || 3)], follow: () => ({ pos: (+(window.xFol || 0)) ? [window.xF.pos[0], 0, window.xF.pos[2]] : [window.xHome[0], 0, window.xHome[1]], yaw: 0, state: window.xF.state, ct: window.xF.ct }), setup, each: eval(`(i,I,p)=>{window.xHero();window.xStay();${E.EACH || ''}}`) };
});

// the old Saint Ebb in his church, for the picture of before and after. MOVE=walk1,left,walk2,drop,die
const E = process.env, W = +(E.W || 480), HT = +(E.HT || 300);
export default (E.MOVE || 'left').split(',').map((k0, ix) => {
  const [k, aa, dd, nn, ee, half, sk] = k0.split(':');
  const setup = eval(`async p=>{ p.inv=1e9; G.pause=async()=>{}; if(Opt.v) Opt.v.hints=0;
    if(G.region!=='parish'){ await G.travel('parish',{land:true,seed:112}); await App.follow; }
    await World.jump('parish.lair',112); await App.follow; for(let i=0;i<60;i++)G.update(1/60);
    let f=null; for(let i=0;i<900&&!f;i++){G.serve&&G.serve();await new Promise(r=>setTimeout(r,10));f=G.foes.find(q=>q.kindName==='ebb')}
    window.xF=f; Math.random.seed && Math.random.seed(5);
    G.bossBegin=()=>{}; Story.bark=()=>{}; G.cut=false; G.bossPhase=()=>{};
    f.hp=f.maxHp=1e5; const k='${k}', H=f.home; window.xHome=[H.x,H.z];
    const put=()=>{ p.inv=9;p.hp=100;p.dead=false; p.pos=[H.x,World.height(H.x,H.z+5.5),H.z+5.5];p.yaw=Math.PI;};
    window.xStay=()=>{ if(f.state==='walk'){f.pos[0]=H.x;f.pos[2]=H.z;} };
    window.xHero=put; p.reset([H.x,0,H.z+5.5],Math.PI); f.yaw=0; f.set('walk',99);
    const st=()=>{put();G.update(1/60);window.xStay()};
    for(let i=0;i<100;i++)st();
    if(${+(half || 1)}===2){ f.cuts=3; for(let i=0;i<240;i++)st(); f.set('walk',99); for(let i=0;i<100;i++)st(); }
    if(k==='die') f.die(); else if(!/walk/.test(k)){ const go=()=>{ const m=f.phase2?['right','drop','left','both','drop']:['left','right','both']; f.turn=m.indexOf(k); f.wind(); }; go(); }
    for(let i=0;i<${+(sk || 0)};i++)st();
  }`);
  return { alone: false, name: `s${String(ix).padStart(2, '0')}_${k}`, size: [W, HT], cols: +(E.COLS || 4), n: +(nn || 4), every: +(ee || 14), from: 0, at: [1.1, 14.5, 0.1], fov: +(E.FOV || 0.75), world: 1, fixed: 1, cam: [Math.PI + +(aa || 0.8), +(dd || 13), +(E.HC || 2), +(E.L || 3)], follow: () => ({ pos: [window.xHome[0], 0, window.xHome[1]], yaw: 0, state: window.xF.state, ct: window.xF.st }), setup, each: eval(`(i,I,p)=>{window.xHero();window.xStay()}`) };
});

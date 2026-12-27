// WHERE: a region. He stands on the way out, the way ahead is decided, and he walks towards it while it sets. Every 13 s the next one
const W=ENV.WHERE||'kelp';
await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player;const I={mag:0,yaw:0,run:false,heavyHeld:false,cx:0,cy:0,cxr:0};Input.read=()=>({...I});Input.take=()=>[];
G.slain.ondrel=1;
await setup(async()=>{await G.travel(W,{land:true,seed:+(ENV.LAND||112)});G.zMax=1e4;await App.follow;for(let i=0;i<40&&World.jobs.size;i++){await wait(20);step(4)}});
Snd.vol('voices',0);Opt.v.hints=0;
const quietly=()=>{for(const f of G.foes)if(!f.__off){f.__off=1;f.dormant=true;f.update=()=>{}}};
const M=World.realm;let til=-99,go=null;
const next=async()=>{const f=M.front();if(!f)return false;const o=f[1],n=M.decide(f[0],o);
 const at=[17,15,19,13,20,11,9].map(d=>[o.ex-o.ux*d,o.ez-o.uz*d]).find(q=>World.walk(...q)<-.6)||[o.x,o.z];
 G.put({p:[at[0],World.height(...at),at[1]],yaw:Math.atan2(o.ux,o.uz)});World.pos=p.pos;quietly();
 for(let i=0;i<30&&World.jobs.size;i++){await wait(10)}
 if(World.live.has(n.id))World.unbuild(n.id,true);n.seen=0;go=[o.ux,o.uz];Snd.hot=0;
 return n};
await setup(async()=>{await next()});
let want=null;
return roll(async t=>{p.hp=p.maxHp;quietly();
 if(t-til>13){til=t;want=await next();if(want===false)return false;await settle();mark(want.tpl)}
 const k=t-til;
 if(k>1.2&&want&&!want.__b){want.__b=1;await World.build(want.id);await settle();mark('ring')}
 R.stepTiles(DT);
 I.mag=k>2.2&&k<7?.75:0;I.yaw=Math.atan2(go[0],go[1]);G.cam.yaw=I.yaw});

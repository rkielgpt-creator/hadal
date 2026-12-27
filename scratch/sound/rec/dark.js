// WHERE, WHO: 0 s lantern up, 5 s covered, 13 s he creeps, 20 s something falls behind WHO, who looks for him and lets it be, 40 s the lantern is up again
const W=ENV.WHERE||'shoal',WHO=ENV.WHO||'hollow';
await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player;const I={mag:0,yaw:0,run:false,heavyHeld:false,flareHeld:false,cx:0,cy:0,cxr:0};Input.read=()=>({...I});Input.take=()=>[];
G.kindle(G.beacons.find(b=>b.id==='shoal.first'));await G.followCurrent();await App.follow;step(16);
await setup(async()=>{await G.travel(W,{seed:+(ENV.LAND||5),quiet:true})});
const r=World.realm;for(let i=0;r.front&&r.front()&&i<60;i++)if(!r.decide(...r.front()))break;
Snd.vol('voices',0);Opt.v.hints=0;
await setup(async()=>{const n=World.nodes.filter(n=>n&&n.r&&(!ENV.ROOM||new RegExp(ENV.ROOM).test(n.tpl))).sort((a,b)=>b.r-a.r)[0];mark(n.tpl);await World.settle([n.x,n.y,n.z],false);G.put({p:[n.x,n.y,n.z],yaw:n.yaw})});
for(const f of G.foes){f.dormant=true;f.update=()=>{}}
const at=p.pos.slice();let f=null;const back=p.yaw+Math.PI;
await setup(async()=>{f=await G.spawnFoe(WHO,{x:at[0]+Math.sin(p.yaw)*7,z:at[2]+Math.cos(p.yaw)*7,yaw:p.yaw,seed:5,trait:false,guest:true});if(f.dormant&&f.wake)f.wake(false);step(5)});
let said=0;const go=(k,g)=>{if(said===k){said=k+1;g()}};
return roll(async t=>{p.hp=p.maxHp;
 if(t<20&&f.state!=='calm'&&f.mind){f.mind.hunt=null;f.mind.alert=0;f.set('calm')}
 if(t>5)go(0,()=>{mark('covered');Dark.cover(p)});
 I.mag=t>13&&t<18?.8:0;I.yaw=I.mag?back+(t-13)*.2:back;
 if(t>20)go(1,()=>{mark('noise '+f.kindName+' '+f.state+' '+dist2(f.pos,p.pos).toFixed(1));Dark.noise([f.pos[0]+2.5,0,f.pos[2]+2.5],20);if(f.mind.hunt)f.mind.hunt.t=10});
 if(t>40)go(2,()=>{mark('up');p.press('flare')});
});

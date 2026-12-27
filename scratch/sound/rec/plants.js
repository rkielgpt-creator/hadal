// WHERE: a region; he walks for 9 s and runs for 7 through what grows there, nobody awake
const W=ENV.WHERE||'shoal';
await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player;const I={mag:0,yaw:0,run:false,heavyHeld:false,cx:0,cy:0,cxr:0};Input.read=()=>({...I});Input.take=()=>[];
await setup(async()=>{await G.travel(W,{land:true,seed:+(ENV.LAND||112)})});
await setup(async()=>{for(let i=0;i<400&&(!Undergrowth.sites.size||!Undergrowth.list.length);i++){step(1);await wait(5)}});
Snd.vol('voices',0);Snd.vol('music',ENV.MUSIC?+ENV.MUSIC:0);Opt.v.hints=0;
// the line of 28 m that has most of it on the way and nothing solid
const S=[...Undergrowth.sites.values()];const at=new Map();for(const s of S)for(let o=0;o<s.cells.length;o+=5)at.set(Math.floor(s.cells[o]/2)+','+Math.floor(s.cells[o+2]/2),s.cells[o+4]);
let best=null;for(const s of S)for(let o=0;o<s.cells.length;o+=15){const x=s.cells[o],z=s.cells[o+2];for(let a=0;a<6.28;a+=.52){let k=0,ok=true;for(let d=0;d<32&&ok;d+=1){const X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(World.walk(X,Z)<-.5+0&&false)ok=false;k+=Math.min(45,at.get(Math.floor(X/2)+','+Math.floor(Z/2))||0)}if(ok&&(!best||k>best.k))best={k,x,z,a,y:s.cells[o+1]}}}
G.put({p:[best.x,World.height(best.x,best.z),best.z],yaw:best.a});await setup(async()=>{await World.settle([best.x,best.y,best.z],false);step(20)});
tell(W+' '+JSON.stringify(best));
let last=null,turn=0;
return roll(async t=>{for(const f of G.foes)if(!f.__off){f.__off=1;f.dormant=true;f.update=()=>{}}p.hp=p.maxHp;I.mag=t>1?.8:0;I.run=t>9;
 // where he cannot go on he turns away
 if(last&&t>1.3&&Math.hypot(p.pos[0]-last[0],p.pos[2]-last[1])<.02){turn+=.05}last=[p.pos[0],p.pos[2]];
 // to where most of it is
 let bx=null;for(let d=-0.9;d<=.9;d+=.3){const a=best.a+turn+d;let k=-Math.abs(d)*8;for(let r=2;r<9;r+=1.5)k+=Math.min(45,at.get(Math.floor((p.pos[0]+Math.sin(a)*r)/2)+','+Math.floor((p.pos[2]+Math.cos(a)*r)/2))||0);if(!bx||k>bx.k)bx={k,a}}
 let e=((bx.a-I.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;I.yaw+=Math.max(-.04,Math.min(.04,e));if(t<.05)I.yaw=best.a});

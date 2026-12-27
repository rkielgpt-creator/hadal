// the hero casts his anchor again and again, then a widow, a penitent and a hollow use what they have that goes on sounding
const W=ENV.WHERE||'kelp';
await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player;const I={mag:0,yaw:0,run:false,heavyHeld:false,cx:0,cy:0,cxr:0};Input.read=()=>({...I});let keys=[];Input.take=()=>keys.splice(0);
await setup(async()=>{await G.travel(W,{land:true,seed:112,quiet:true})});
Snd.vol('voices',0);Opt.v.hints=0;for(const f of G.foes){f.dormant=true;f.update=()=>{}}
let f=null,n=0;p.inv=1e9;
const list=[[12,'widow',['beckon','douse','beckon']],[28,'penitent',['roll','roll']],[40,'hollow',['cast','throw','drag','haul','anchor','sweep']]];
const spawn=async id=>{if(f){G.removeFoe(f.spot)}f=await G.spawnFoe(id,{x:p.pos[0]+1.5,z:p.pos[2]+4.5,yaw:PI,guest:true,trait:false,seed:5});f.dormant=false;if(f.rouse)f.rouse(true)};
return roll(async t=>{p.hp=p.maxHp;p.st=100;p.inv=1e9;
 if(t<11&&Math.round(t*60)%150===30)keys.push('cast');
 const w=list[n];if(w&&t>=w[0]){n++;Snd.muted=true;await setup(()=>spawn(w[1]));Snd.muted=false;f._w=w[2].filter(k=>f.moves&&f.moves[k]);f._i=0;f._t=t+2;mark(w[1]+' '+f._w.join())}
 if(f&&f._w&&f._w.length&&t>f._t&&f.state!=='attack'){f._t=t+4;const m=f._w[f._i++%f._w.length];f.perform(m,{sure:true});mark(m)}
});

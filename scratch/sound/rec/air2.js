// WHERE, LAND, ROOM: in every room 5 s of standing, 5 s of walking, then a knock two metres off, twice
const W=ENV.WHERE||'shoal';
await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player;const I={mag:0,yaw:0,run:false,heavyHeld:false,cx:0,cy:0,cxr:0};Input.read=()=>({...I});Input.take=()=>[];
G.kindle(G.beacons.find(b=>b.id==='shoal.first'));await G.followCurrent();await App.follow;step(16);await setup(async()=>{await G.travel(W,{seed:+(ENV.LAND||5),quiet:true})});
const r=World.realm;for(let i=0;r.front&&r.front()&&i<60;i++)if(!r.decide(...r.front()))break;
Snd.vol('voices',0);Opt.v.hints=0;if(ENV.NOAIR)Snd.hangs=()=>null;if(ENV.NOEV)Snd.evs=[];
let nodes=World.nodes.filter(n=>n&&n.kind!=='base'&&(!ENV.ROOM||new RegExp(ENV.ROOM).test(n.tpl)));const seen=new Set();nodes=nodes.filter(n=>!seen.has(n.tpl)&&seen.add(n.tpl));
let ni=0,til=0,done=0;
const go=async()=>{const n=nodes[ni++];if(!n)return false;mark(n.tpl+' '+(Snd.airOf?Snd.airOf(n):''));const l=n.way&&Realm.line(n);const [cx,cz]=l?l[l.length>>1]:[n.x,n.z];await World.settle([cx,n.y||0,cz],false);const a=(n.yaw||0);const x=cx-(l?0:Math.sin(a)*n.r*.4),z=cz-(l?0:Math.cos(a)*n.r*.4);const q=World.walk(x,z)<-.2?[x,World.height(x,z),z]:[cx,World.height(cx,cz),cz];G.put({p:q,yaw:a});go.n=n;go.c=[cx,cz];await settle();return true};
await setup(go);let k0=-1;
return roll(async t=>{for(const f of G.foes)if(!f.__off){f.__off=1;f.dormant=true;f.update=()=>{}}p.hp=p.maxHp;if(t-til>13){til=t;k0=-1;if(!await go())return false}
 const k=t-til;if(Math.round(t*60)%60===0)(res.tr=res.tr||[]).push([k.toFixed(1),p.pos.map(v=>v.toFixed(0)).join(),I.yaw.toFixed(2),I.mag,Math.hypot(go.c[0]-p.pos[0],go.c[1]-p.pos[2]).toFixed(1),p.state||p.act||'' ]);I.mag=k>5&&k<10?.75:0;const c=go.c;const d=[c[0]-p.pos[0],c[1]-p.pos[2]];I.yaw=Math.hypot(...d)>(go.n.r||6)*.5?Math.atan2(d[0],d[1])+.5:I.yaw+.008;
 for(const [i,at] of [10.3,11.6].entries())if(k>at&&k0<i){k0=i;(res.airs=res.airs||[]).push([go.n.tpl,Snd.air,World.node&&World.node.tpl]);Snd.play('knock',{p:[p.pos[0]+Math.sin(p.yaw)*2,p.pos[1]+1,p.pos[2]+Math.cos(p.yaw)*2],keep:true,r:1})}});

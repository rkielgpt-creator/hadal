// WHERE: a region; stands for 20 s, then walks for the rest, nobody awake
const W=ENV.WHERE||'shoal';
await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player;const I={mag:0,yaw:0,run:false,heavyHeld:false,cx:0,cy:0,cxr:0};Input.read=()=>({...I});Input.take=()=>[];
if(W!=='first'){G.kindle(G.beacons.find(b=>b.id==='shoal.first'));await G.followCurrent();await App.follow;step(16);await setup(async()=>{await G.travel(W,{seed:+(ENV.LAND||5),quiet:true})});
 const r=World.realm;for(let i=0;r.front&&r.front()&&i<60;i++)if(!r.decide(...r.front()))break;}
Snd.vol('voices',0);Opt.v.hints=0;
let nodes=World.nodes?World.nodes.filter(n=>n&&n.r&&(!ENV.ROOM||new RegExp(ENV.ROOM).test(n.tpl))):[];let ni=0,til=0;
const go=async()=>{const n=nodes[ni++%nodes.length];mark(n.tpl);await World.settle([n.x,n.y,n.z],false);const [x,,z]=n.world?n.world(0,-n.r*.6):[n.x,0,n.z];const q=World.walk&&World.walk(x,z)>-.2?[n.x,n.y,n.z]:[x,World.height(x,z),z];G.put({p:q,yaw:n.yaw});go.n=n;await settle()};
const ST=+(ENV.STAND||8),WK=+(ENV.WALK||8);
if(W!=='first')await setup(go);
return roll(async t=>{for(const f of G.foes)if(!f.__off){f.__off=1;f.dormant=true;f.update=()=>{}}p.hp=p.maxHp;if(W!=='first'&&t-til>ST+WK){til=t;await go()}const k=(t-til)%(ST+WK);I.mag=k>ST?.75:0;if(W!=='first'){const n=go.n;const d=[n.x-p.pos[0],n.z-p.pos[2]];I.yaw=Math.hypot(...d)>(n.r||8)*.5?Math.atan2(d[0],d[1])+.5:I.yaw+.008}else I.yaw=k>ST?0:0});

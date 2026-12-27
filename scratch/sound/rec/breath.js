// WHERE: a region. Rested 8 s, half spent 12, spent 12, at rest again 10, badly hurt 14
const W=ENV.WHERE||'shoal';
await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player;const I={mag:0,yaw:0,run:false,heavyHeld:false,cx:0,cy:0,cxr:0};Input.read=()=>({...I});Input.take=()=>[];
if(W!=='first'){G.kindle(G.beacons.find(b=>b.id==='shoal.first'));await G.followCurrent();await App.follow;step(16);await setup(async()=>{await G.travel(W,{seed:+(ENV.LAND||5),quiet:true})})}
Snd.vol('voices',0);Opt.v.hints=0;
const PH=[[8,100,1,0],[12,40,1,.6],[12,0,1,.6],[10,100,1,0],[14,100,.12,0]];
return roll(t=>{for(const f of G.foes)if(!f.__off){f.__off=1;f.dormant=true;f.update=()=>{}}let k=0,s=t;while(k<PH.length-1&&s>PH[k][0]){s-=PH[k][0];k++}const q=PH[k];p.st=q[1];p.stT=1;p.hp=q[2]*p.maxHp;if(ENV.HOT!=='0'){Snd.told={t:Snd.now(),k:q[3]};Snd.hot=q[3]}});

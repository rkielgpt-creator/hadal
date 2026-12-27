// K: hermit ondrel ebb sisters; the keeper wears down over FOR seconds, dies, and REST seconds follow
const K=ENV.K||'hermit',FOR=+(ENV.FOR||70);const REG={hermit:'first',ondrel:'first',ebb:'parish',sisters:'kelp'}[K];
await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player,SKILL=.7;const bot={I:{mag:0,yaw:0,run:false,heavyHeld:false,cx:0,cy:0,cxr:0}};Input.read=()=>({...bot.I});Input.take=()=>[];
Snd.vol('voices',0);Opt.v.hints=0;
const gauss=(m,s)=>m+s*Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(TAU*Math.random());
const think=()=>{const I=bot.I;I.run=false;I.heavyHeld=false;const L=G.foes.filter(f=>!f.dead&&!f.gone&&!f.dormant&&dist2(f.pos,p.pos)<22).sort((a,b)=>dist2(a.pos,p.pos)-dist2(b.pos,p.pos)),f=L[0];
 for(const o of L){const hit=o.state==='attack'&&o.clip&&o.clip.hit&&o.clip.hit[0];if(!hit){o._sees=null;continue}if(o._sees!==o.move+o.clip){o._sees=o.move+o.clip;o._lead=Math.random()<SKILL?Math.max(.02,gauss(.17,.09)):-1}
  if(o._lead>0&&dist2(o.pos,p.pos)<4.2&&hit[0]-o.ct<o._lead&&o.ct<hit[0]){o._lead=-1;if(p.st>5){I.mag=1;I.yaw=yawOf(p.pos,o.pos)+(Math.random()<.5?1.3:-1.3);p.press(Math.random()<.75?'roll':'parry');return}}}
 if(f&&!o_in(f)&&Math.random()<.012&&dist2(f.pos,p.pos)<5)return void((I.mag=1),(I.yaw=yawOf(p.pos,f.pos)+1.4),p.press('roll'));
 I.castHeld=p.cast.on;if(!f)return void(I.mag=0);const to=f.pos,d=dist2(to,p.pos)-f.r,tired=p.st<25;I.yaw=yawOf(p.pos,to);if(tired&&d<3)return void((I.mag=.8),(I.yaw+=PI));I.mag=d>1.35?1:0;I.run=d>7;if(d<2.1&&p.st>20&&!p.buf&&Math.random()<.14)p.press(f.open>0||Math.random()<.8?'atk':'heavy')};
const o_in=()=>false;
for(const e of['kill','boss','death','respawn'])Bus.on(e,d=>mark(e+(d&&d.foe?':'+d.foe.kindName:'')+(d&&d.phase?':'+d.phase:'')));
{const M=Snd.music;Snd.music=function(t){mark('music '+t);return M.call(this,t)}}
let boss=()=>G.foes.filter(f=>!f.gone&&(K==='sisters'?/sisters/.test(f.kindName):K==='ebb'?/ebb/.test(f.kindName):K==='ondrel'?/abbess/.test(f.kindName):/hermit/.test(f.kindName)));
if(REG==='first'){if(K==='hermit'){await setup(async()=>{const s=Shoal.hermit;G.put({p:[s.o.x||0,0,s.o.z-7],yaw:0});step(5)})}
 else await setup(async()=>{Shoal.hermit.foe.die();step(60);G.kindle(Shoal.last);G.put({p:[0,0,70],yaw:0});step(18)});}
else{G.kindle(G.beacons.find(b=>b.id==='shoal.first'));await G.followCurrent();await App.follow;step(16);await setup(async()=>{await G.travel(REG,{seed:+(ENV.LAND||5),quiet:true})});const r=World.realm;for(let i=0;r.front&&r.front()&&i<60;i++)if(!r.decide(...r.front()))break;
 await setup(async()=>{const n=World.nodes.find(n=>n&&(Rooms.defs[n.tpl]||{}).kind==='lair');await World.settle([n.x,n.y,n.z],false);const [x,,z]=n.world?n.world(0,-n.r*.6):[n.x,0,n.z];G.put({p:[x,World.height(x,z),z],yaw:n.yaw})})}
let t0=null,done=null;
return roll(async t=>{if(K==='ondrel'&&t<1&&!Shoal.fight&&G.useA)G.use();
 const B=boss().filter(f=>!f.dead);p.hp=Math.max(p.hp,p.maxHp*.55);
 if(t0===null){if(G.bossF||Snd.fight?.keeper){t0=t;mark('fight')}if(t>14&&t0===null){for(const f of B){f.dormant=false;f.rouse&&f.rouse(true);f.begin&&f.begin()}}}
 if(t0!==null&&done===null){const k=(t-t0)/FOR;for(const f of B){const m=f.maxHp*Math.max(.02,1-k*(K==='sisters'?(f===boss()[0]?1.6:1):1));f.hp=Math.min(f.hp,m+f.maxHp*.02);if(k<1)f.hp=Math.max(f.hp,m-f.maxHp*.03);if(k>=1||(K==='sisters'&&f===boss()[0]&&k>.62)){f.hp=1;f.inv=0;f.hurt(9999,9,{p:f.core(),n:[0,0,-1],v:[0,0,9],dir:[0,0,1],swing:[1,0,0],heavy:true,by:p,kind:'slash'})}}
  if(!B.length&&boss().length){done=t;mark('done')}}
 if(t0!==null&&!done)think();else bot.I.mag=0;
});

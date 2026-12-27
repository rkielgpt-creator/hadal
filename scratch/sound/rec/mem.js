// what the decoded sounds take, in play. WHO, WHERE, FOR as in fight.js
const size=()=>{const by={};let sum=0;for(const n in Snd.buf){const q=Snd.buf[n],b=q.b;if(!b)continue;const m=b.length*b.numberOfChannels*4/1048576;sum+=m;by[q.from]=(by[q.from]||0)+m}return {sum:+sum.toFixed(1),n:Object.keys(Snd.buf).length,by:Object.fromEntries(Object.entries(by).map(([k,v])=>[k,+v.toFixed(1)]))}};
res.lean=Snd.lean;let peak=0;const LINES=[];
const each=t=>{if(Math.round(t*60)%120===0){const s=size();peak=Math.max(peak,s.sum);if(Math.round(t*60)%900===0)LINES.push([Math.round(t),s])}};
// WHO: creatures, FOR seconds of a fight led by the scripted player of sess.js, then REST seconds. WHERE: region
const W=ENV.WHERE||'shoal';
await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player,SKILL=+(ENV.SKILL||.6);const bot={I:{mag:0,yaw:0,run:false,heavyHeld:false,cx:0,cy:0,cxr:0}};Input.read=()=>({...bot.I});Input.take=()=>[];
if(W!=='first'){G.kindle(G.beacons.find(b=>b.id==='shoal.first'));await G.followCurrent();await App.follow;step(16);await setup(async()=>{await G.travel(W,{seed:+(ENV.LAND||5),quiet:true})})}
if(ENV.AIR)Snd.airOf=()=>ENV.AIR;if(ENV.DRY)for(const k in HALLS)HALLS[k][1]=-60;Snd.vol('voices',0);Opt.v.hints=0;
const gauss=(m,s)=>m+s*Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(TAU*Math.random());
const think=()=>{const I=bot.I;I.run=false;I.heavyHeld=false;const L=G.foes.filter(f=>!f.dead&&!f.gone&&!f.dormant&&dist2(f.pos,p.pos)<14).sort((a,b)=>dist2(a.pos,p.pos)-dist2(b.pos,p.pos)),f=L[0];
 for(const o of L){const hit=o.state==='attack'&&o.clip&&o.clip.hit&&o.clip.hit[0];if(!hit){o._sees=null;continue}if(o._sees!==o.move+o.clip){o._sees=o.move+o.clip;o._lead=Math.random()<SKILL?Math.max(.02,gauss(.17,.09)):-1}
  if(o._lead>0&&dist2(o.pos,p.pos)<4.2&&hit[0]-o.ct<o._lead&&o.ct<hit[0]){o._lead=-1;if(p.st>5){I.mag=1;I.yaw=yawOf(p.pos,o.pos)+(Math.random()<.5?1.3:-1.3);p.press(Math.random()<.75?'roll':'parry');return}}}
 if(p.hp<p.maxHp*.38&&p.flask>0&&(!f||dist2(f.pos,p.pos)>2.6||Math.random()<.02))return void(I.mag=0,p.state==='move'&&p.press('heal'));
 I.castHeld=p.cast.on;if(f&&!p.cast.on&&p.st>45&&p.state==='move'&&Math.random()<.006)return void((I.mag=0),(I.castHeld=Math.random()<.4),p.press('cast'));
 if(!f)return void(I.mag=0);const to=f.pos,d=dist2(to,p.pos)-f.r,tired=p.st<25;I.yaw=yawOf(p.pos,to);if(tired&&d<3)return void((I.mag=.8),(I.yaw+=PI));I.mag=d>1.35?1:0;if(d<1.9&&p.st>20&&!p.buf&&Math.random()<.14)p.press(f.open>0||Math.random()<.8?'atk':'heavy')};
const FOR=+(ENV.FOR||30);let started=false,k=0;const who=(ENV.WHO||'chorister,chorister,hollow').split(',');const L=[];let hits=0;
for(const f of G.foes)f.dormant=true;
Bus.on('kill',e=>mark('kill '+e.foe.kindName));Bus.on('hurt',e=>mark('hurt '+Math.round(e.dmg||0)));
const spawn=async()=>{for(let i=0;i<who.length;i++){const a=-.6+1.2*i/Math.max(1,who.length-1)+p.yaw;const o={x:p.pos[0]+Math.sin(a)*6,z:p.pos[2]+Math.cos(a)*6,yaw:a+PI,guest:true,trait:false,part:'tenor'};const r=await G.spawnFoe(who[i],o);const f=r&&r.core?r:r&&r.foe;if(f)L.push(f)}for(const f of L){f.dormant=false;if(f.rouse)f.rouse(true)}};
await setup(spawn);
return roll(async t=>{each(t);res.peak=peak;res.lines=LINES;for(const f of G.foes)if(!L.includes(f)&&!f.__off){f.__off=1;f.dormant=true;f.update=()=>{}}
 p.hp=Math.max(p.hp,p.maxHp*(+(ENV.HP||.5)));if(t<FOR){think();if(L.every(f=>f.dead)&&t<FOR-6){L.length=0;await setup(spawn);Snd.muted=false}}else if(t<FOR+.1){for(const f of L)if(!f.dead){f.hp=1;f.inv=0;f.hurt(999,5,{p:f.core(),n:[0,0,-1],v:[0,0,9],dir:[0,0,1],swing:[1,0,0],heavy:true,by:p,kind:'slash'})}bot.I.mag=0;mark('end')}else bot.I.mag=0});

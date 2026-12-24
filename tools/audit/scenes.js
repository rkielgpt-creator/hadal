// what the audits listen to, and the moments of the game they can jump to
const Audit={log:[],real:0,
 add(k,s){this.log.push([this.real,k,s]);},
 wrap(){const A=this,f=(o,n,k,s)=>{const w=o&&o[n];if(!w)return;o[n]=function(...a){A.add(k,s(...a));return w.apply(this,a);};};
  const q=x=>x===undefined?'':typeof x==='number'?+x.toFixed(2):x,pos=p=>p?'@'+p.map(v=>v.toFixed(1)).join(','):'';
  f(Snd,'play','snd',(n,o={})=>n+(o.v!==undefined?' v'+q(o.v):'')+(o.r!==undefined?' r'+q(o.r):'')+' '+(o.p?pos(o.p):'(everywhere)'));f(Snd,'step','snd',(p,o={})=>'step'+(o.wet?'Wet':'')+' '+pos(p));f(Snd,'at','snd',(n,p)=>n+' goes on '+pos(p));f(Snd,'music','music',t=>t);f(Snd,'hush','snd',(k,s)=>'(hush '+q(k)+' for '+q(s)+')');
  for(const n of ['splash','dust'])f(FX,n,'fx',(p,...r)=>n+' '+r.slice(0,2).map(q).join(' ')+pos(p));for(const n of ['sparks','embers','ichor','dissolve'])f(FX,n,'fx',(p,...r)=>n+pos(p));f(FX,'flash','fx',(p,s)=>'flash '+q(s));f(FX,'column','fx',(p,r)=>'column '+q(r));f(FX,'dome','fx',(p,r)=>'dome '+q(r));f(FX,'ring','fx',(x,z,w)=>'ring '+q(w));
  f(G,'shake','feel',k=>'shake '+q(k));f(G,'hitstop','feel',k=>'stop '+q(k));f(G,'slowmo','feel',(k,s)=>'slow '+q(k)+' for '+q(s));f(G,'kick','feel',k=>'kick '+q(k));f(Input,'buzz','feel',k=>'buzz '+q(k));f(G,'light','fx',()=>'light');
  for(const n of ['say','banner','toast','place','bossName','died','victory'])f(UI,n,'text',a=>n+' '+(a||''));
  f(Bus,'emit','bus',e=>e);
 },
 // contacts nobody asked for: a foot that arrives, a blade that meets the ground
 mem:new Map(),
 contact(key,p,gy,h,dt,min){let m=this.mem.get(key);if(!m){this.mem.set(key,{y:p[1],v:0,air:false,p:p.slice()});return;}const v=(p[1]-m.y)/dt,on=p[1]-gy<h;if(p[1]-gy>h+.03)m.air=true;if(on&&m.air){m.air=false;if(m.v<-min)this.add('touch',key+' v'+m.v.toFixed(1)+' '+'@'+p.map(x=>x.toFixed(1)).join(','));}m.y=p[1];m.v=v;m.p=p.slice();},
 watch(dt){dt=G.dt||dt;if(dt<1e-3)return;const p=G.player,P=p.rig&&p.rig.P;if(P&&P[16])for(const [n,b] of [['hero foot R',16],['hero foot L',20]]){const q=P[b];if(q)this.contact(n,q,World.height(q[0],q[2]),.14,dt,.35);}if(p.body.blade){const tip=p.body.blade(1.32);this.contact('hero sword tip',tip,World.height(tip[0],tip[2]),.03,dt,.8);}if(P)this.contact('hero hips',P[1],World.height(P[1][0],P[1][2]),.42,dt,.5);
  G.foes.forEach((f,i)=>{if(f.dormant||f.gone||!f.rig||f.keeper||f.kindName==='hermit')return;const P=f.rig.P,n=f.kindName+' '+i;for(const [m,b] of [['foot R',16],['foot L',20]])if(P[b])this.contact(n+' '+m,P[b],World.height(P[b][0],P[b][2]),.17,dt,.3);if(P[1])this.contact(n+' hips',P[1],World.height(P[1][0],P[1][2]),.42,dt,.4);if(P[5])this.contact(n+' head',P[5],World.height(P[5][0],P[5][2]),.3,dt,.4);});},
 text(every){const L=this.log.filter(l=>every||!/^(splash 0\.[0-3]\d? [1-4]@|dissolve@|(frame)$)/.test(l[2])),o=[];let i=0;while(i<L.length){const t=L[i][0],m={};let j=i;while(j<L.length&&L[j][0]-t<.03){(m[L[j][1]]=m[L[j][1]]||[]).push(L[j][2]);j++;}i=j;const ks=Object.keys(m);o.push(t.toFixed(2)+'  '+ks.map(k=>k+': '+[...new Set(m[k])].slice(0,8).join('; ')).join('  |  '));}return '\n'+o.join('\n');}};
const quiet=()=>{G.later.length=0;G.cine=null;G.cut=false;UI.bars(false);};
// a fresh Shoal with the hero standing at x, z
const begin=(x=0,z=2,yaw=0)=>{G.slain={};G.fell={};G.lit={};G.did={};G.clearStage();G.openStage('shoal');G.setPieces();G.mode='play';UI.title(false);quiet();Shoal.stage=0;for(const k in UI.shown)delete UI.shown[k];G.player.reset([x,0,z],yaw);G.cam.yaw=yaw;G.cam.pitch=.12;G.cam.f=[x,1.5+World.height(x,z),z];for(const b of G.foes)b.seed=b.seed||1;};
const alone=(...keep)=>{for(const k of ['c1','c2','c3','hermit','ondrel'])if(!keep.includes(k)&&Shoal[k]){Shoal[k].dead=true;if(Shoal[k].foe)G.clearFoe(Shoal[k].foe);}if(!keep.includes('hermit'))Shoal.silent=true;};
const pushAt=list=>{const L=list.map(x=>x.slice());return T=>{while(L.length&&L[0][0]<=T){const a=L.shift()[1];typeof a==='function'?a(G.player):Input.push(a);}};};
const C1=o=>{begin(1.5,o||16.4,.05);G.step0;for(let i=0;i<200;i++)G.update(1/60);const f=Shoal.c1.foe;G.lockOn(f);return f;};
const Ondrel=()=>{begin(0,86);alone('ondrel');Shoal.met=true;Shoal.arena=true;Shoal.bounds();Shoal.begin(Shoal.ondrel.foe,true);};
const Scenes={
 title:{is:'the title',len:4,go(){G.title();}},
 opening:{is:'pressing Descend',len:9,go(){begin();G.title();},fire(){G.begin();}},
 walk:{is:'walking out of the first water',len:4,go(){begin();},tick(T){Input.keys.KeyW=1;}},
 run:{is:'running, then stopping',len:4,go(){begin();},tick(T){Input.keys.KeyW=T<2.4?1:0;Input.keys.ShiftLeft=1;}},
 kindle:{is:'lighting the first beacon',len:4,go({fast}){begin(.62,2.2);fast(.4);},fire(){G.use();}},
 rest:{is:'resting at a lit beacon',len:4,go({fast}){begin(.62,2.2);G.beacons[0].on=1;G.player.hp=40;fast(.4);},fire(){G.use();}},
 emerge:{is:'the first Chorister rises',len:5,go({fast}){begin(1.2,10.6,.05);fast(.2);},tick(T){Input.keys.KeyW=T<.6?1:0;}},
 chorister:{is:'standing before an awake Chorister, taking its blows',len:9,go({fast}){C1(15.6);},tick(T){G.player.hp=100;}},
 combo:{is:'three light blows, then a heavy, on a Chorister',len:5,go({fast}){const f=C1();f.hp=f.maxHp=900;this.tick=pushAt([[.1,'atk'],[.45,'atk'],[.95,'atk'],[2.4,'heavy']]);}},
 kill:{is:'a Chorister dies',len:5,go({fast}){const f=C1();f.hp=4;this.tick=pushAt([[.1,'atk'],[.6,'atk']]);}},
 riposte:{is:'a parried Chorister is run through',len:5,go({fast}){const f=C1(17);f.hp=f.maxHp=400;this.tick=pushAt([[.05,()=>f.parried(G.player)],[.6,'atk']]);}},
 roll:{is:'rolling, stepping back, flaring, drinking',len:6,go({fast}){begin(0,6);G.player.hp=40;this.tick=T=>{Input.keys.KeyW=T<.6?1:0;pq(T);};const pq=pushAt([[.2,'roll'],[1.4,'roll'],[2.6,'flare'],[3.6,'heal']]);}},
 charge:{is:'a heavy held to the full, on nothing',len:4,go({fast}){begin(0,6);Input.hv=true;this.tick=pushAt([[.1,'heavy'],[1.9,()=>{Input.hv=false;}]]);}},
 hermit:{is:'the Hermit wakes',len:12,go({fast}){begin(0,47.2);alone('hermit');fast(.3);},tick(T){Input.keys.KeyW=T<.9?1:0;G.player.hp=100;}},
 hermitend:{is:'the Hermit dies',len:6,go({fast}){begin(0,50);alone('hermit');fast(4);},fire(){const f=Shoal.hermit.foe;f.hp=0;f.die();},tick(T){G.player.hp=100;}},
 gate:{is:'parting the water',len:4,go({fast}){begin(0,70.6);alone('ondrel');G.beacons[1].on=1;fast(.5);},fire(){Shoal.pass();}},
 bossintro:{is:'she comes down',len:11,go({fast}){begin(0,79);alone('ondrel');Shoal.arena=true;Shoal.bounds();fast(.2);},fire(){Shoal.intro(Shoal.ondrel.foe);}},
 again:{is:'she comes down a second time',len:4,go({fast}){Ondrel();}},
 boss:{is:'the fight with Ondrel',len:14,go({fast}){Ondrel();fast(4);},tick(){G.player.hp=100;}},
 boss2:{is:'the fight with Ondrel unmasked',len:16,go({fast}){Ondrel();fast(4);const b=Shoal.ondrel.foe;b.phase2=1;b.p2=1;},tick(){G.player.hp=100;}},
 phase:{is:'her mask breaks',len:8,go({fast}){Ondrel();fast(4);},fire(){const b=Shoal.ondrel.foe;b.hp=b.maxHp*.5;b.toPhase();}},
 bossend:{is:'she dies',len:12,go({fast}){Ondrel();fast(4);},fire(){const b=Shoal.ondrel.foe;b.phase2=1;b.hp=0;b.die();}},
 death:{is:'the hero drowns, and comes back',len:9,go({fast}){C1(15.4);},fire(){const f=Shoal.c1.foe;G.player.hp=1;G.player.takeHit({dmg:50,kind:'heavy',foe:f,from:f.pos});}},
};

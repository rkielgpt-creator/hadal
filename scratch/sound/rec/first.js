// the hand-made shore from end to end, walked at ease; nobody awake
await setup(async()=>{UI.start(true,0,112);step(510)});
const p=G.player;const I={mag:0,yaw:0,run:false,heavyHeld:false,cx:0,cy:0,cxr:0};Input.read=()=>({...I});Input.take=()=>[];Snd.vol('voices',0);Opt.v.hints=0;
const P=[[0,4],[1,20],[-1,34],[0,48],[0,60],[0,72],[1,84],[0,100],[0,108]];let i=0,hold=0;let was='';const HELD=()=>[...Snd.held].map(h=>(h.in||h).name).filter(n=>n&&/Air/.test(n)).join('+');
return roll(async t=>{for(const f of G.foes)if(!f.__off){f.__off=1;f.dormant=true;f.update=()=>{}}p.hp=p.maxHp;if(G.mode!=='play')G.mode='play';
 const k='z'+Math.round(p.pos[2]/4)*4+' '+Snd.air+' ['+HELD()+']';if(k!==was){was=k;mark(k)}
 if(hold>0){hold-=1/60;I.mag=0;return}const [x,z]=P[i]||P[P.length-1];const d=[x-p.pos[0],z-p.pos[2]];if(Math.hypot(...d)<1.5){i++;hold=6;if(i>=P.length)return;return}I.mag=.75;I.yaw=Math.atan2(d[0],d[1])});

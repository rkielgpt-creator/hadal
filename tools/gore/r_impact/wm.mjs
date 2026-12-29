import {boot} from './boot.mjs';import {LIB} from './lib.mjs';
const g=await boot({w:320,h:200,q:2});await g.page.evaluate(LIB);
const r=await g.page.evaluate(async()=>{const out=[];G.clearFoes();G.cine=null;for(const kd of ['water','blood','brine']){resetSeed(3);
 const S=World.solids.filter(s=>s[2]>.3&&s[2]<2.6&&(s[3]===undefined||s[3]>2.2)).map(s=>({s,d:Math.hypot(s[0],s[1]-32)})).sort((a,b)=>a.d-b.d);const s=S[0].s;const to=vnorm([s[0]*1,0,s[1]-32]);const an=Math.atan2(-to[0],-to[2]);const N=[Math.sin(an),0,Math.cos(an)],T=[N[2],0,-N[0]];const P=[s[0]+N[0]*(s[2]+1.0),0,s[1]+N[2]*(s[2]+1.0)];const y=World.height(P[0],P[2]);
 G.put({p:[P[0]-T[0]*1.6,0,P[2]-T[2]*1.6],yaw:an+Math.PI});for(let k=0;k<50;k++)G.update(1/60);WallMarks.wipe();
 const k=Spill.id(kd),dir=vnorm(vadd(vmul(N,-1),vadd(vmul(T,.18),[0,.10,0]))),v=vmul(dir,7),back=vnorm(vadd(vmul(N,.3),T));let last=-1;const O=[P[0],y+1.35,P[2]],M=14;Spill.walls(O);
 for(let j=0;j<M;j++)last=Spill.cast(last,k,vadd(vadd(O,vmul(T,-.2+.4*j/(M-1))),[0,.25-.5*j/(M-1),0]),v,vnorm(vadd(vmul(N,-1),[0,.1,0])),back,vnorm([T[0]*.5,.8,T[2]*.5]),1.5);
 for(let i=0;i<36;i++)G.update(1/60);const d=WallMarks.d;let a=0,b=0,mm=0,R1=0,run=0,so=0;for(let q=0;q<WallMarks.n;q++){const o=q*WALL_W;if(d[o+7]>1.5)b++;else{a++;mm+=d[o+15];R1+=d[o+3];run+=WallMarks.to[q]}so=d[o+11]}
 out.push([kd,'drops',a,'fine',b,'mm',(mm/a).toFixed(2),'radius',(R1/a*1000).toFixed(1)+'mm','run',(run/a).toFixed(3),'solid',so.toFixed(2),'col',[...d.slice(8,11)].map(x=>x.toFixed(3)).join(',')].join(' '))}
 return out});console.log(r.join('\n'));await g.close();
